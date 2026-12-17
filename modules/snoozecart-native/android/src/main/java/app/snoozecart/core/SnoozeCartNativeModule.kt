package app.snoozecart.core

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.core.app.NotificationManagerCompat
import app.snoozecart.core.data.ItemStatus
import app.snoozecart.core.data.SnoozeCartItem
import app.snoozecart.core.data.SnoozeCartStore
import app.snoozecart.core.detection.Rules
import app.snoozecart.core.detection.siteKey
import app.snoozecart.core.reminders.Reminders
import app.snoozecart.core.service.SnoozeCartAccessibilityService
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import java.util.UUID

/** Settings as they come from JavaScript. */
class SettingsRecord : Record {
  @Field var hourlyRate: Double? = null
  @Field var extraCheckoutLabels: List<String> = emptyList()
  @Field var ignoredPackages: List<String> = emptyList()
  @Field var ignoredSites: List<String> = emptyList()
  @Field var paused: Boolean = false
}

/** What JavaScript can call. The typed JS side is in modules/snoozecart-native/src/SnoozeCartNativeModule.ts. */
class SnoozeCartNativeModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val store by lazy { SnoozeCartStore(context) }

  override fun definition() = ModuleDefinition {
    Name("SnoozeCartNative")

    Constant("delayHours") { SnoozeCartAccessibilityService.DELAY_HOURS }

    // --- permissions ---------------------------------------------------------------------------

    Function("isAccessibilityEnabled") { SnoozeCartAccessibilityService.isEnabled(context) }

    Function("areNotificationsEnabled") { NotificationManagerCompat.from(context).areNotificationsEnabled() }

    Function("openAccessibilitySettings") {
      startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
    }

    /** App info screen, where "Allow restricted settings" lives on Android 13+ for sideloaded apps. */
    Function("openAppDetails") {
      startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${context.packageName}")))
    }

    // --- snoozecart bank ----------------------------------------------------------------------------

    Function("getItems") { store.items().map { it.toMap() } }

    Function("setItemStatus") { id: String, status: String ->
      val next = ItemStatus.of(status)
      store.setStatus(id, next)
      if (next != ItemStatus.WAITING) Reminders.cancel(context, id)
    }

    Function("removeItem") { id: String ->
      Reminders.cancel(context, id)
      store.remove(id)
    }

    /** Goes back to the checkout (page or app). Returns false when we have no way to get there. */
    Function("reopenItem") { id: String ->
      val intent = store.item(id)?.let { Reminders.checkoutIntent(context, it) } ?: return@Function false
      context.startActivity(intent)
      true
    }

    // --- settings ------------------------------------------------------------------------------

    Function("getSettings") { store.settings().toMap() }

    Function("saveSettings") { settings: SettingsRecord ->
      store.saveSettings(
        app.snoozecart.core.data.Settings(
          hourlyRate = settings.hourlyRate?.takeIf { it > 0 },
          extraCheckoutLabels = settings.extraCheckoutLabels.map(String::trim).filter(String::isNotEmpty).distinct(),
          ignoredPackages = settings.ignoredPackages.distinct(),
          ignoredSites = settings.ignoredSites.map(::siteKey).filter(String::isNotEmpty).distinct(),
          paused = settings.paused,
        ),
      )
    }

    // --- rules ---------------------------------------------------------------------------------

    /** Replaces the detection rules with the JS copy of rules/checkout-rules.json. Throws if it does not parse. */
    Function("setRules") { json: String ->
      Rules.parse(json)
      store.saveRulesJson(json)
    }

    // --- tinkering helpers ---------------------------------------------------------------------

    /** Adds a fake item whose reminder fires in a few seconds, to test notifications without waiting 4 h. */
    Function("addTestItem") { delaySeconds: Int ->
      val now = System.currentTimeMillis()
      val item = SnoozeCartItem(
        id = UUID.randomUUID().toString(),
        label = "example-shop.com",
        packageName = "com.android.chrome",
        url = "https://example.com/checkout",
        price = "84,50 €",
        amount = 84.5,
        createdAt = now,
        remindAt = now + delaySeconds * 1000L,
        status = ItemStatus.WAITING,
      )
      store.add(item)
      Reminders.schedule(context, item)
    }

    /** Shows the overlay with fake data. Returns false when the accessibility service is off. */
    Function("showTestOverlay") {
      val service = SnoozeCartAccessibilityService.instance ?: return@Function false
      service.showTestOffer()
      true
    }
  }

  private fun startActivity(intent: Intent) {
    context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
  }
}
