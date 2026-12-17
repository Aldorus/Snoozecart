package app.snoozecart.core.detection

/** Labels in front of a total, after [cleanLabel]. Order totals win over subtotals. */
private val TOTAL_LABELS = listOf(
  "order total", "grand total", "estimated total", "total to pay", "total",
  "total de la commande", "montant total", "total a payer", "total estime", "total ttc",
)
private val SUBTOTAL_LABELS = listOf("subtotal", "sub-total", "sous-total", "sous total")

private const val CURRENCY = "(?:[$€£]|eur|usd|cad|chf|gbp)"
private val MONEY = Regex(
  // "€49.99", "EUR 23,99", "84,50 €", "1 299,99 €", "23,99 EUR"
  "(?:$CURRENCY\\s?\\d(?:[\\d\\s.,]*\\d)?|\\d(?:[\\d\\s.,]*\\d)?\\s?$CURRENCY(?![a-z]))",
  RegexOption.IGNORE_CASE,
)
/** "(1 article)", "(2 items)" and similar counts that shops put next to "Subtotal". */
private val COUNT_IN_PARENS = Regex("\\(\\s*\\d+[^)]*\\)")

object Price {
  /** First amount in a string, as displayed: "Pay €49.99" -> "€49.99". */
  fun findMoney(text: String): String? = MONEY.find(text.replace('\u00A0', ' ').replace('\u202F', ' '))?.value?.trim()

  /** The price to show: the labeled total, else the largest amount on screen (usually bigger than shipping or a discount). */
  fun extractTotal(nodes: List<ScreenNode>): String? = labeledTotal(nodes) ?: largestAmount(nodes)

  /**
   * The amount next to a total label ("Total de la commande : 23,99 €", the label and the amount
   * in separate nodes, or the amount split over several nodes like "23" "," "99" "€"), else a subtotal.
   */
  fun labeledTotal(nodes: List<ScreenNode>): String? {
    var subtotal: String? = null
    for ((i, node) in nodes.withIndex()) {
      val label = cleanLabel(node.text)
      val isTotal = TOTAL_LABELS.any { label.startsWith(it) }
      val isSubtotal = SUBTOTAL_LABELS.any { label.startsWith(it) }
      if (!isTotal && !isSubtotal) continue
      val amount = findMoney(node.text) ?: amountAfter(nodes, i) ?: continue
      if (isSubtotal) subtotal = subtotal ?: amount else return amount
    }
    return subtotal
  }

  /** Amount in the next few nodes, also trying them glued together for prices split into parts. */
  private fun amountAfter(nodes: List<ScreenNode>, index: Int): String? {
    val next = nodes.subList(index + 1, minOf(index + 5, nodes.size)).map { it.text }
    next.firstNotNullOfOrNull(::findMoney)?.let { return it }
    for (count in 2..next.size) {
      findMoney(next.take(count).joinToString(""))?.let { return it }
    }
    return null
  }

  private fun largestAmount(nodes: List<ScreenNode>): String? =
    nodes.mapNotNull { findMoney(it.text) }.maxByOrNull { parseAmount(it) ?: 0.0 }

  /** "Sous-total (1 article) :" -> "sous-total". */
  private fun cleanLabel(text: String) = normalize(text).replace(COUNT_IN_PARENS, "").trim().trimEnd(':').trim()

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
