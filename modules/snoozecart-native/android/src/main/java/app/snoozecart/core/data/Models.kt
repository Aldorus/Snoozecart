package app.snoozecart.core.data

import org.json.JSONArray
import org.json.JSONObject

enum class ItemStatus(val key: String) {
  /** In the snoozecart bank, the reminder has not fired yet. */
  WAITING("waiting"),
  /** The reminder fired: time to decide. */
  READY("ready"),
  BOUGHT("bought"),
  DROPPED("dropped");

  companion object {
    fun of(key: String) = entries.firstOrNull { it.key == key } ?: WAITING
  }
}

/** Something the user put in the snoozecart bank instead of buying it right away. */
data class SnoozeCartItem(
  val id: String,
  /** Shown to the user: the shop's domain or the app's name. */
  val label: String,
  /** App the checkout was in (a shopping app or a browser). */
  val packageName: String,
  /** Page to reopen when the checkout was in a browser. */
  val url: String?,
  val price: String?,
  val amount: Double?,
  val createdAt: Long,
  val remindAt: Long,
  val status: ItemStatus,
) {
  fun toJson(): JSONObject = JSONObject()
    .put("id", id)
    .put("label", label)
    .put("packageName", packageName)
    .put("url", url)
    .put("price", price)
    .put("amount", amount)
    .put("createdAt", createdAt)
    .put("remindAt", remindAt)
    .put("status", status.key)

  /** Shape handed to JavaScript, see modules/snoozecart-native/src/SnoozeCartNative.types.ts. */
  fun toMap(): Map<String, Any?> = mapOf(
    "id" to id,
    "label" to label,
    "packageName" to packageName,
    "url" to url,
    "price" to price,
    "amount" to amount,
    "createdAt" to createdAt.toDouble(),
    "remindAt" to remindAt.toDouble(),
    "status" to status.key,
  )

  companion object {
    fun fromJson(o: JSONObject) = SnoozeCartItem(
      id = o.getString("id"),
      label = o.getString("label"),
      packageName = o.getString("packageName"),
      url = o.optStringOrNull("url"),
      price = o.optStringOrNull("price"),
      amount = if (o.isNull("amount")) null else o.optDouble("amount"),
      createdAt = o.getLong("createdAt"),
      remindAt = o.getLong("remindAt"),
      status = ItemStatus.of(o.optString("status")),
    )
  }
}

data class Settings(
  /** Net pay per hour, used to show a price as hours of work. Null hides it. */
  val hourlyRate: Double? = null,
  /** Extra checkout button labels, merged with the bundled rules. */
  val extraCheckoutLabels: List<String> = emptyList(),
  /** Apps where SnoozeCart should never show up, merged with the bundled rules. */
  val ignoredPackages: List<String> = emptyList(),
  /** Sites where SnoozeCart should never show up, merged with the bundled rules. */
  val ignoredSites: List<String> = emptyList(),
  /** Stops detection without turning the accessibility service off. */
  val paused: Boolean = false,
) {
  fun toJson(): JSONObject = JSONObject()
    .put("hourlyRate", hourlyRate)
    .put("extraCheckoutLabels", JSONArray(extraCheckoutLabels))
    .put("ignoredPackages", JSONArray(ignoredPackages))
    .put("ignoredSites", JSONArray(ignoredSites))
    .put("paused", paused)

  fun toMap(): Map<String, Any?> = mapOf(
    "hourlyRate" to hourlyRate,
    "extraCheckoutLabels" to extraCheckoutLabels,
    "ignoredPackages" to ignoredPackages,
    "ignoredSites" to ignoredSites,
    "paused" to paused,
  )

  companion object {
    fun fromJson(o: JSONObject) = Settings(
      hourlyRate = if (o.isNull("hourlyRate")) null else o.optDouble("hourlyRate"),
      extraCheckoutLabels = o.optJSONArray("extraCheckoutLabels").strings(),
      ignoredPackages = o.optJSONArray("ignoredPackages").strings(),
      ignoredSites = o.optJSONArray("ignoredSites").strings(),
      paused = o.optBoolean("paused"),
    )
  }
}

private fun JSONObject.optStringOrNull(key: String): String? = if (isNull(key)) null else optString(key)

private fun JSONArray?.strings(): List<String> = if (this == null) emptyList() else List(length()) { getString(it) }
