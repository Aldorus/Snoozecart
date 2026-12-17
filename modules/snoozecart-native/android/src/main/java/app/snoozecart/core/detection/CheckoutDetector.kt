package app.snoozecart.core.detection

/** What we found on a checkout screen. */
data class Checkout(
  /** Why it matched: "url" or "button". Handy when tuning the rules. */
  val reason: String,
  /** Page address when the screen is a browser, with a scheme so it can be reopened. */
  val url: String?,
  /** Price as displayed, e.g. "84,50 €". */
  val price: String?,
)

/**
 * Decides whether the visible screen is a checkout. Two ways to match, checked in order:
 *  1. a browser whose address looks like a checkout or payment page,
 *  2. a clickable button whose label is a checkout label ("Place order", "Payer 12,00 €"), on a screen
 *     that also shows a price. A label alone is not enough: words like "Pay" or "Commander" show up in
 *     menus and settings, and a cart page is not a checkout yet.
 * Plain "Cart" icons in a toolbar are clickable, so they never match on their own.
 */
class CheckoutDetector(private val rules: Rules) {

  fun detect(packageName: String, nodes: List<ScreenNode>): Checkout? {
    val url = rules.browserFor(packageName)?.let { browser ->
      nodes.firstOrNull { it.viewId != null && it.viewId in browser.urlBarIds }?.text?.trim()
    }
    val button = nodes.firstOrNull { it.clickable && isCheckoutLabel(normalize(it.text)) }
    val price = Price.labeledTotal(nodes) ?: button?.let { Price.findMoney(it.text) } ?: Price.extractTotal(nodes)

    val reason = when {
      url != null && rules.checkoutUrlPatterns.any { it.containsMatchIn(url) } -> "url"
      button != null && price != null -> "button"
      else -> return null
    }
    return Checkout(reason, url?.let(::withScheme), price)
  }

  /** Exact label, or the label followed by an amount ("pay €49.99", "payer 12,00 €"). */
  private fun isCheckoutLabel(text: String): Boolean = rules.checkoutLabels.any { label ->
    text == label || (text.startsWith("$label ") && text.any(Char::isDigit))
  }

  private fun withScheme(url: String) = if (url.startsWith("http")) url else "https://$url"
}
