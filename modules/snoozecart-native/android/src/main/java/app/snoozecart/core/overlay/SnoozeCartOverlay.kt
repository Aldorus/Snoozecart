package app.snoozecart.core.overlay

import android.accessibilityservice.AccessibilityService
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.WindowManager
import android.view.animation.DecelerateInterpolator
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import app.snoozecart.core.R
import kotlin.math.roundToInt

/** What the overlay shows for one checkout. */
data class Offer(
  /** Shop domain or app name. */
  val label: String,
  val price: String?,
  /** Price divided by the user's hourly rate, when both are known. */
  val hoursOfWork: Double?,
  /** Hours left on an item already in the snoozecart bank for this shop. */
  val alreadyWaitingHours: Int?,
  /** Checkout seen in a browser: "never" then applies to the site, not the whole browser. */
  val isWebsite: Boolean,
)

/**
 * The card drawn over the checkout. It is plain Android views because it lives in the accessibility
 * service's window (TYPE_ACCESSIBILITY_OVERLAY needs no extra permission), outside of React Native.
 */
class SnoozeCartOverlay(private val service: AccessibilityService) {
  private val windowManager = service.getSystemService(WindowManager::class.java)
  private var root: View? = null

  val isShowing get() = root != null

  fun show(
    offer: Offer,
    delays: List<Int>,
    onPick: (hours: Int) -> Unit,
    onNotNow: () -> Unit,
    onNeverHere: () -> Unit,
  ) {
    dismiss()
    val card = LinearLayout(service).apply {
      orientation = LinearLayout.VERTICAL
      setPadding(dp(24), dp(24), dp(24), dp(16))
      background = rounded(CARD, dp(28).toFloat())
      isClickable = true // keep taps on the card from reaching the dim background
    }

    card.addView(text("🌙", 40f))
    card.addView(text(service.getString(R.string.snoozecart_overlay_title), 22f, bold = true).spaced(top = 8))
    card.addView(text(listOfNotNull(offer.label, offer.price).joinToString(" · "), 16f, MUTED).spaced(top = 4))
    offer.hoursOfWork?.let { hours ->
      card.addView(text(service.getString(R.string.snoozecart_overlay_hours_of_work, formatHours(hours)), 16f, ACCENT, bold = true).spaced(top = 12))
    }
    offer.alreadyWaitingHours?.let { left ->
      card.addView(text(service.getString(R.string.snoozecart_overlay_already_waiting, left), 14f, MUTED).spaced(top = 8))
    }
    card.addView(text(service.getString(R.string.snoozecart_overlay_body), 15f, INK).spaced(top = 12))

    // The choices come in after a short beat (see LOCK_MS): first the card with the price and the
    // hours of work, then the buttons. Invisible views take no taps, and the dim layer swallows the rest.
    val choices = LinearLayout(service).apply {
      orientation = LinearLayout.VERTICAL
      visibility = View.INVISIBLE
    }
    val row = LinearLayout(service).apply { orientation = LinearLayout.HORIZONTAL }
    delays.forEachIndexed { i, hours ->
      row.addView(
        primaryButton(service.getString(R.string.snoozecart_overlay_delay, hours)) { onPick(hours) },
        LinearLayout.LayoutParams(0, dp(52), 1f).apply { if (i > 0) marginStart = dp(8) },
      )
    }
    choices.addView(row, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(20) })
    choices.addView(textButton(service.getString(R.string.snoozecart_overlay_not_now), INK, onNotNow).spaced(top = 8))
    choices.addView(textButton(service.getString(if (offer.isWebsite) R.string.snoozecart_overlay_never_site else R.string.snoozecart_overlay_never_here), MUTED, onNeverHere).spaced(top = 0))
    card.addView(choices, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT))

    val dim = FrameLayout(service).apply {
      setBackgroundColor(DIM)
      isClickable = true // swallow taps so the checkout underneath cannot be used while the card is up
      addView(card, FrameLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT, Gravity.BOTTOM).apply {
        setMargins(dp(12), 0, dp(12), dp(48))
      })
    }

    val params = WindowManager.LayoutParams(
      MATCH_PARENT,
      MATCH_PARENT,
      WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
      WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
      PixelFormat.TRANSLUCENT,
    )
    windowManager.addView(dim, params)
    root = dim
    animateIn(dim, card, choices)
  }

  /** The card slides up over the dimmed page; LOCK_MS later the choices fade in. */
  private fun animateIn(dim: View, card: View, choices: View) {
    dim.alpha = 0f
    card.translationY = dp(32).toFloat()
    dim.animate().alpha(1f).setDuration(200).start()
    card.animate().translationY(0f).setDuration(280).setInterpolator(DecelerateInterpolator()).start()

    choices.alpha = 0f
    choices.translationY = dp(10).toFloat()
    dim.postDelayed({
      if (root !== dim) return@postDelayed
      choices.visibility = View.VISIBLE
      choices.animate().alpha(1f).translationY(0f).setDuration(220).setInterpolator(DecelerateInterpolator()).start()
    }, LOCK_MS)
  }

  fun dismiss() {
    root?.let { runCatching { windowManager.removeView(it) } }
    root = null
  }

  // --- small view helpers -------------------------------------------------------------------

  private fun text(value: String, sizeSp: Float, color: Int = INK, bold: Boolean = false) = TextView(service).apply {
    text = value
    textSize = sizeSp
    setTextColor(color)
    if (bold) typeface = Typeface.DEFAULT_BOLD
  }

  private fun primaryButton(label: String, onClick: () -> Unit) = Button(service).apply {
    text = label
    isAllCaps = false
    textSize = 16f
    typeface = Typeface.DEFAULT_BOLD
    setTextColor(ON_ACCENT)
    background = rounded(ACCENT, dp(16).toFloat())
    setOnClickListener { onClick() }
  }

  private fun textButton(label: String, color: Int, onClick: () -> Unit) = TextView(service).apply {
    text = label
    textSize = 15f
    setTextColor(color)
    gravity = Gravity.CENTER
    setPadding(0, dp(12), 0, dp(12))
    setOnClickListener { onClick() }
  }

  private fun <T : View> T.spaced(top: Int): T = apply {
    layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(top) }
  }

  private fun rounded(color: Int, radius: Float) = GradientDrawable().apply {
    setColor(color)
    cornerRadius = radius
  }

  private fun dp(value: Int) = (value * service.resources.displayMetrics.density).roundToInt()

  private fun formatHours(hours: Double): String =
    if (hours < 10) "%.1f".format(hours) else hours.roundToInt().toString()

  // Same blues as global.css in the app, light or dark following the system.
  private val isDark get() =
    (service.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
  private val INK get() = if (isDark) Color.parseColor("#F1F5F9") else Color.parseColor("#0F172A")
  private val MUTED get() = if (isDark) Color.parseColor("#A3B1C6") else Color.parseColor("#475569")
  private val ACCENT get() = if (isDark) Color.parseColor("#60A5FA") else Color.parseColor("#2563EB")
  private val ON_ACCENT get() = if (isDark) Color.parseColor("#0F172A") else Color.WHITE
  private val CARD get() = if (isDark) Color.parseColor("#111827") else Color.parseColor("#F8FAFC")

  private companion object {
    val DIM = Color.parseColor("#99000000")

    /** How long the page stays locked before the choices appear. */
    const val LOCK_MS = 400L
  }
}
