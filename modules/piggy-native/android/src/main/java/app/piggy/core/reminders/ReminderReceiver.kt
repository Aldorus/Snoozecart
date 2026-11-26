package app.piggy.core.reminders

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import app.piggy.core.data.ItemStatus
import app.piggy.core.data.PiggyStore

/** Handles the alarm firing and the "Let it go" notification button. */
class ReminderReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val id = intent.getStringExtra(Reminders.EXTRA_ITEM_ID) ?: return
    val store = PiggyStore(context)
    when (intent.action) {
      Reminders.ACTION_REMIND -> {
        val item = store.item(id)?.takeIf { it.status == ItemStatus.WAITING } ?: return
        store.setStatus(id, ItemStatus.READY)
        Reminders.notify(context, item)
      }
      Reminders.ACTION_DROP -> {
        store.setStatus(id, ItemStatus.DROPPED)
        Reminders.cancel(context, id)
      }
    }
  }
}
