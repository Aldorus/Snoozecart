package app.snoozecart.core.reminders

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import app.snoozecart.core.data.ItemStatus
import app.snoozecart.core.data.SnoozeCartStore

/** Alarms do not survive a reboot, so put them back. Overdue ones fire right away. */
class BootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action != Intent.ACTION_BOOT_COMPLETED) return
    SnoozeCartStore(context).items()
      .filter { it.status == ItemStatus.WAITING }
      .forEach { Reminders.schedule(context, it) }
  }
}
