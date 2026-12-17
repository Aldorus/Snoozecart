package app.snoozecart.core.service

import android.accessibilityservice.AccessibilityService
import android.content.ComponentName
import android.content.Context
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import app.snoozecart.core.data.ItemStatus
import app.snoozecart.core.data.SnoozeCartItem
import app.snoozecart.core.data.SnoozeCartStore
import app.snoozecart.core.detection.Checkout
import app.snoozecart.core.detection.CheckoutDetector
import app.snoozecart.core.detection.Price
import app.snoozecart.core.detection.Rules
import app.snoozecart.core.detection.ScreenNode
import app.snoozecart.core.detection.siteKey
import app.snoozecart.core.overlay.Offer
import app.snoozecart.core.overlay.SnoozeCartOverlay
import app.snoozecart.core.reminders.Reminders
import java.util.UUID
import kotlin.math.ceil

/**
 * Reads the screen of the app in front, and when it looks like a checkout, covers it with the
 * snoozecart bank card. Screen text is only looked at in memory; what gets saved is the item the user
 * chose to snooze (shop, price, page address).
 */
class SnoozeCartAccessibilityService : AccessibilityService() {

  private val handler = Handler(Looper.getMainLooper())
  private lateinit var store: SnoozeCartStore
  /** Copy of rules/checkout-rules.json baked into the APK, used until the JS app pushes its own. */
  private lateinit var bundledJson: String
  private var rulesSource: String? = null
  private lateinit var parsedRules: Rules
  private lateinit var overlay: SnoozeCartOverlay

  /**
   * Shop -> time until which we stay quiet there (an hour after "Not now", a minute after snoozing).
   * A shop is a site in a browser, or the app itself, so "Not now" on one site leaves the others alone.
   */
  private val quietUntil = mutableMapOf<String, Long>()
  /**
   * App or browser -> time until which the whole thing stays quiet, whatever the shop. A single purchase
   * often crosses several shops (store.com cart, then checkout.shopify.com), and going back after a choice
   * lands on a page that looks like a checkout too: without this, the card pops up a second time.
   */
  private val quietPackageUntil = mutableMapOf<String, Long>()
  private val scan = Runnable { scanActiveWindow() }

  override fun onServiceConnected() {
    store = SnoozeCartStore(this)
    bundledJson = assets.open(Rules.ASSET_NAME).bufferedReader().use { it.readText() }
    overlay = SnoozeCartOverlay(this)
    instance = this
  }

  override fun onAccessibilityEvent(event: AccessibilityEvent) {
    val pkg = event.packageName?.toString() ?: return
    if (pkg == packageName || overlay.isShowing) return
    // Screens fire many events while they load; wait until they settle before reading.
    handler.removeCallbacks(scan)
    handler.postDelayed(scan, SCAN_DEBOUNCE_MS)
  }

  override fun onInterrupt() = Unit

  override fun onDestroy() {
    instance = null
    handler.removeCallbacksAndMessages(null)
    if (::overlay.isInitialized) overlay.dismiss()
    super.onDestroy()
  }

  private fun scanActiveWindow() {
    if (overlay.isShowing) return
    val settings = store.settings()
    if (settings.paused) return

    val root = rootInActiveWindow ?: return
    val pkg = root.packageName?.toString() ?: return
    val rules = currentRules().withExtras(settings.extraCheckoutLabels, settings.ignoredPackages, settings.ignoredSites)
    if (pkg == packageName || pkg in rules.ignoredPackages) return
    if ((quietPackageUntil[pkg] ?: 0L) > now()) return

    val checkout = CheckoutDetector(rules).detect(pkg, flatten(root)) ?: return
    val site = checkout.url?.let(::hostOf)
    if (site != null && rules.isIgnoredSite(site)) return
    if ((quietUntil[shopKey(pkg, site)] ?: 0L) > now()) return
    // The wait is over and the user came back to decide: do not ask them to snooze again.
    val label = site ?: appLabel(pkg)
    if (store.items().any { it.status == ItemStatus.READY && it.label == label }) return
    offer(pkg, site, checkout, settings.hourlyRate)
  }

  /** Rules from the JS app when there are some, else the bundled copy. Parsed again only when they change. */
  private fun currentRules(): Rules {
    val json = store.rulesJson() ?: bundledJson
    if (json != rulesSource) {
      parsedRules = runCatching { Rules.parse(json) }.getOrElse { Rules.parse(bundledJson) }
      rulesSource = json
    }
    return parsedRules
  }

  private fun offer(pkg: String, site: String?, checkout: Checkout, hourlyRate: Double?) {
    val label = site ?: appLabel(pkg)
    val amount = checkout.price?.let(Price::parseAmount)
    val waiting = store.items().firstOrNull { it.status == ItemStatus.WAITING && it.label == label }

    overlay.show(
      Offer(
        label = label,
        price = checkout.price,
        hoursOfWork = if (amount != null && hourlyRate != null && hourlyRate > 0) amount / hourlyRate else null,
        alreadyWaitingHours = waiting?.let { ceil((it.remindAt - now()) / HOUR_MS.toDouble()).toInt().coerceAtLeast(1) },
        isWebsite = site != null,
      ),
      delays = DELAY_HOURS,
      onPick = { hours ->
        snooze(pkg, label, checkout, amount, hours, replacing = waiting)
        leave(pkg, shopKey(pkg, site))
      },
      onNotNow = {
        overlay.dismiss()
        quietUntil[shopKey(pkg, site)] = now() + NOT_NOW_QUIET_MS
        quietPackageUntil[pkg] = now() + PACKAGE_QUIET_MS
      },
      onNeverHere = {
        // In a browser, skip this site only, not every site opened in that browser.
        store.saveSettings(
          store.settings().let {
            if (site != null) it.copy(ignoredSites = (it.ignoredSites + siteKey(site)).distinct())
            else it.copy(ignoredPackages = (it.ignoredPackages + pkg).distinct())
          },
        )
        overlay.dismiss()
      },
    )
  }

  private fun snooze(pkg: String, label: String, checkout: Checkout, amount: Double?, hours: Int, replacing: SnoozeCartItem?) {
    replacing?.let {
      Reminders.cancel(this, it.id)
      store.remove(it.id)
    }
    val item = SnoozeCartItem(
      id = UUID.randomUUID().toString(),
      label = label,
      packageName = pkg,
      url = checkout.url,
      price = checkout.price,
      amount = amount,
      createdAt = now(),
      remindAt = now() + hours * HOUR_MS,
      status = ItemStatus.WAITING,
    )
    store.add(item)
    Reminders.schedule(this, item)
  }

  /** Closes the card and backs out of the checkout, without popping up again on the way out. */
  private fun leave(pkg: String, shop: String) {
    overlay.dismiss()
    quietUntil[shop] = now() + AFTER_SNOOZE_QUIET_MS
    quietPackageUntil[pkg] = now() + PACKAGE_QUIET_MS
    performGlobalAction(GLOBAL_ACTION_BACK)
  }

  /** Shows the card with made-up data, so the overlay can be tried from the app. */
  fun showTestOffer() = handler.post {
    overlay.show(
      Offer(label = "example-shop.com", price = "84,50 €", hoursOfWork = store.settings().hourlyRate?.let { 84.5 / it }, alreadyWaitingHours = null, isWebsite = true),
      delays = DELAY_HOURS,
      onPick = { overlay.dismiss() },
      onNotNow = { overlay.dismiss() },
      onNeverHere = { overlay.dismiss() },
    )
  }

  private fun appLabel(pkg: String): String = try {
    packageManager.getApplicationLabel(packageManager.getApplicationInfo(pkg, 0)).toString()
  } catch (_: PackageManager.NameNotFoundException) {
    pkg
  }

  private fun shopKey(pkg: String, site: String?) = site?.let(::siteKey) ?: pkg

  private fun hostOf(url: String): String? = Uri.parse(url).host?.removePrefix("www.")

  private fun now() = System.currentTimeMillis()

  companion object {
    /** The choices on the card, in hours. */
    val DELAY_HOURS = listOf(4, 24, 48)

    const val HOUR_MS = 60 * 60 * 1000L
    private const val SCAN_DEBOUNCE_MS = 400L
    private const val NOT_NOW_QUIET_MS = 60 * 60 * 1000L
    private const val AFTER_SNOOZE_QUIET_MS = 5 * 60 * 1000L
    private const val PACKAGE_QUIET_MS = 3 * 60 * 1000L
    private const val MAX_NODES = 800

    /** The running service, if the user turned it on. Used for the "try the overlay" button. */
    @Volatile
    var instance: SnoozeCartAccessibilityService? = null
      private set

    fun isEnabled(context: Context): Boolean {
      val me = ComponentName(context, SnoozeCartAccessibilityService::class.java).flattenToString()
      val enabled = Settings.Secure.getString(context.contentResolver, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES) ?: return false
      return enabled.split(':').any { it.equals(me, ignoreCase = true) }
    }

    /** Depth-first list of visible texts. A node counts as clickable if it or one of its 3 closest ancestors is. */
    fun flatten(root: AccessibilityNodeInfo): List<ScreenNode> {
      val out = ArrayList<ScreenNode>()
      fun visit(node: AccessibilityNodeInfo, depthSinceClickable: Int) {
        if (out.size >= MAX_NODES || !node.isVisibleToUser) return
        val clickable = node.isClickable || depthSinceClickable in 1..3
        val text = (node.text ?: node.contentDescription)?.toString()?.trim()
        if (!text.isNullOrEmpty()) out += ScreenNode(text, clickable, node.viewIdResourceName)
        val next = when {
          node.isClickable -> 1
          depthSinceClickable > 0 -> depthSinceClickable + 1
          else -> 0
        }
        for (i in 0 until node.childCount) node.getChild(i)?.let { visit(it, next) }
      }
      visit(root, 0)
      return out
    }
  }
}
