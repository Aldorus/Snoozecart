package app.piggy.core.detection

private val TOTAL_LABEL = Regex(
  "^(order total|grand total|total|estimated total|total \\(.{1,20}\\)|total a payer|montant total|total de la commande|total estime|total ttc|sous-total|subtotal)$",
)
private val INLINE_TOTAL = Regex("^(total|order total|montant total|total ttc)\\s*:?\\s*(.+)$")
private val MONEY = Regex(
  "(?:[$€£]\\s?\\d[\\d\\s.,]*\\d|[$€£]\\s?\\d|\\d[\\d\\s.,]*\\s?(?:[$€£]|eur|usd|cad)\\b|\\d[\\d\\s.,]*\\s?[$€£])",
  RegexOption.IGNORE_CASE,
)

object Price {
  /** First amount in a string, as displayed: "Pay €49.99" -> "€49.99". */
  fun findMoney(text: String): String? = MONEY.find(text.replace(' ', ' '))?.value?.trim()

  /** The displayed total next to a "Total" label, preferring order totals over subtotals. */
  fun extractTotal(nodes: List<ScreenNode>): String? {
    var subtotal: String? = null
    for ((i, node) in nodes.withIndex()) {
      val label = normalize(node.text)
      INLINE_TOTAL.find(label)?.groupValues?.get(2)?.let(::findMoney)?.let { return it }
      if (!TOTAL_LABEL.matches(label)) continue
      val amount = nodes.subList(i + 1, minOf(i + 4, nodes.size)).firstNotNullOfOrNull { findMoney(it.text) } ?: continue
      if (label.startsWith("sous") || label.startsWith("sub")) subtotal = subtotal ?: amount else return amount
    }
    return subtotal
  }

  /**
   * "$84.50", "84,50 €", "1 299,99 €" or "$1,299.99" -> a number.
   * The last separator followed by exactly two digits is the decimal separator.
   */
  fun parseAmount(display: String): Double? {
    val digits = display.replace(Regex("[^\\d.,]"), "")
    if (digits.isEmpty()) return null
    val decimal = Regex("[.,](\\d{2})$").find(digits)
    val whole = (if (decimal != null) digits.substring(0, decimal.range.first) else digits).replace(Regex("[.,]"), "")
    val cents = decimal?.groupValues?.get(1) ?: "00"
    return "${whole.ifEmpty { "0" }}.$cents".toDoubleOrNull()
  }
}
