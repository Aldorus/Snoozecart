package app.snoozecart.core.detection

import java.text.Normalizer

/** One piece of visible text on screen, flattened from the accessibility tree. */
data class ScreenNode(
  val text: String,
  /** True when the node or a close ancestor is clickable (buttons often wrap a label). */
  val clickable: Boolean,
  val viewId: String? = null,
)

private val DIACRITICS = Regex("\\p{Mn}+")
private val SPACES = Regex("\\s+")

/** Lowercase, no accents, single spaces: "Procéder  au Paiement" -> "proceder au paiement". */
fun normalize(text: String): String =
  Normalizer.normalize(text, Normalizer.Form.NFD)
    .replace(DIACRITICS, "")
    .replace('\u00A0', ' ')
    .replace('\u2019', '\'')
    .lowercase()
    .replace(SPACES, " ")
    .trim()
