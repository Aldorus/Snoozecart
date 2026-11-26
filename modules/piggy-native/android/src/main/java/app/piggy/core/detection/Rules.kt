package app.piggy.core.detection

import org.json.JSONArray
import org.json.JSONObject

data class Browser(val packageName: String, val urlBarIds: List<String>)

/** Parsed rules/checkout-rules.json. Labels are stored normalized so matching is a plain comparison. */
data class Rules(
  val checkoutLabels: List<String>,
  val cartTitles: Set<String>,
  val checkoutUrlPatterns: List<Regex>,
  val ignoredPackages: Set<String>,
  val browsers: List<Browser>,
) {
  fun browserFor(packageName: String): Browser? = browsers.firstOrNull { it.packageName == packageName }

  /** Adds what the user typed in the app's settings on top of the bundled file. */
  fun withExtras(extraLabels: List<String>, extraIgnoredPackages: List<String>) = copy(
    checkoutLabels = (checkoutLabels + extraLabels.map(::normalize)).filter { it.isNotEmpty() }.distinct(),
    ignoredPackages = ignoredPackages + extraIgnoredPackages,
  )

  companion object {
    const val ASSET_NAME = "checkout-rules.json"

    fun parse(json: String): Rules {
      val root = JSONObject(json)
      return Rules(
        checkoutLabels = root.strings("checkoutLabels").map(::normalize),
        cartTitles = root.strings("cartTitles").map(::normalize).toSet(),
        checkoutUrlPatterns = root.strings("checkoutUrlPatterns").map { Regex(it, RegexOption.IGNORE_CASE) },
        ignoredPackages = root.strings("ignoredPackages").toSet(),
        browsers = root.optJSONArray("browsers").objects().map {
          Browser(it.getString("package"), it.strings("urlBarIds"))
        },
      )
    }
  }
}

private fun JSONObject.strings(key: String): List<String> {
  val array = optJSONArray(key) ?: return emptyList()
  return List(array.length()) { array.getString(it) }
}

private fun JSONArray?.objects(): List<JSONObject> =
  if (this == null) emptyList() else List(length()) { getJSONObject(it) }
