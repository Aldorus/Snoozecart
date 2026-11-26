package app.piggy.core.reminders

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import app.piggy.core.data.ItemStatus
import app.piggy.core.data.PiggyStore

/** Alarms do not survive a reboot, so put them back. Overdue ones fire right away. */
class BootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action != Intent.ACTION_BOOT_COMPLETED) return
    PiggyStore(context).items()
      .filter { it.status == ItemStatus.WAITING }
      .forEach { Reminders.schedule(context, it) }
  }
}
