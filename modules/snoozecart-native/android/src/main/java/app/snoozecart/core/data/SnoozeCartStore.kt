package app.snoozecart.core.data

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

/**
 * Everything SnoozeCart keeps, as JSON in SharedPreferences. Nothing leaves the phone.
 * The accessibility service, the reminder receiver and the JS module all go through this class.
 */
class SnoozeCartStore(context: Context) {
  private val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

  fun items(): List<SnoozeCartItem> = synchronized(LOCK) {
    val array = JSONArray(prefs.getString(KEY_ITEMS, "[]"))
    List(array.length()) { SnoozeCartItem.fromJson(array.getJSONObject(it)) }
  }

  fun item(id: String): SnoozeCartItem? = items().firstOrNull { it.id == id }

  /** Read, change and write the item list in one step. */
  fun updateItems(transform: (List<SnoozeCartItem>) -> List<SnoozeCartItem>): List<SnoozeCartItem> = synchronized(LOCK) {
    val next = transform(items())
    prefs.edit().putString(KEY_ITEMS, JSONArray(next.map { it.toJson() }).toString()).apply()
    next
  }

  fun add(item: SnoozeCartItem) = updateItems { listOf(item) + it }

  fun setStatus(id: String, status: ItemStatus) = updateItems { items ->
    items.map { if (it.id == id) it.copy(status = status) else it }
  }

  fun remove(id: String) = updateItems { items -> items.filterNot { it.id == id } }

  fun settings(): Settings = synchronized(LOCK) {
    prefs.getString(KEY_SETTINGS, null)?.let { Settings.fromJson(JSONObject(it)) } ?: Settings()
  }

  fun saveSettings(settings: Settings) = synchronized(LOCK) {
    prefs.edit().putString(KEY_SETTINGS, settings.toJson().toString()).apply()
  }

  /** Rules pushed by the JS app (rules/checkout-rules.json). Null until the app has run once. */
  fun rulesJson(): String? = prefs.getString(KEY_RULES, null)

  fun saveRulesJson(json: String) {
    prefs.edit().putString(KEY_RULES, json).apply()
  }

  private companion object {
    const val PREFS_NAME = "snoozecart"
    const val KEY_ITEMS = "items"
    const val KEY_SETTINGS = "settings"
    const val KEY_RULES = "rules"
    val LOCK = Any()
  }
}
