package app.snoozecart.core.reminders

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import app.snoozecart.core.R
import app.snoozecart.core.data.SnoozeCartItem

/** Schedules the "time to decide" alarm for an item and shows its notification. */
object Reminders {
  private const val CHANNEL_ID = "snoozecart-reminders"
  const val ACTION_REMIND = "app.snoozecart.action.REMIND"
  const val ACTION_DROP = "app.snoozecart.action.DROP"
  const val EXTRA_ITEM_ID = "itemId"

  fun schedule(context: Context, item: SnoozeCartItem) {
    val alarms = context.getSystemService(AlarmManager::class.java)
    val pending = receiverIntent(context, ACTION_REMIND, item.id)
    // Exact alarms need a permission the user may not have granted; a few minutes late is fine for a 4 h wait.
    if (Build.VERSION.SDK_INT < 31 || alarms.canScheduleExactAlarms()) {
      alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, item.remindAt, pending)
    } else {
      alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, item.remindAt, pending)
    }
  }

  fun cancel(context: Context, itemId: String) {
    context.getSystemService(AlarmManager::class.java).cancel(receiverIntent(context, ACTION_REMIND, itemId))
    NotificationManagerCompat.from(context).cancel(itemId.hashCode())
  }

  fun notify(context: Context, item: SnoozeCartItem) {
    val manager = NotificationManagerCompat.from(context)
    if (!manager.areNotificationsEnabled()) return
    ensureChannel(context)

    val title = context.getString(R.string.snoozecart_reminder_title)
    val body = listOfNotNull(item.label, item.price).joinToString(" · ")
    val builder = NotificationCompat.Builder(context, CHANNEL_ID)
      .setSmallIcon(R.drawable.snoozecart_notification)
      .setColor(0xFF2563EB.toInt()) // primary blue, same as the app
      .setContentTitle(title)
      .setContentText(body)
      .setStyle(NotificationCompat.BigTextStyle().bigText("$body\n${context.getString(R.string.snoozecart_reminder_body)}"))
      .setAutoCancel(true)
      .setCategory(NotificationCompat.CATEGORY_REMINDER)
      .addAction(0, context.getString(R.string.snoozecart_reminder_drop), receiverIntent(context, ACTION_DROP, item.id))

    // Tapping the notification goes straight back to the checkout when we know how to get there.
    checkoutIntent(context, item)?.let { intent ->
      val pending = PendingIntent.getActivity(
        context, item.id.hashCode(), intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
      )
      builder.setContentIntent(pending)
      builder.addAction(0, context.getString(R.string.snoozecart_reminder_go_back), pending)
    }

    try {
      manager.notify(item.id.hashCode(), builder.build())
    } catch (_: SecurityException) {
      // POST_NOTIFICATIONS was revoked between the check and the call.
    }
  }

  /** Opens the page in the browser it came from, or the shopping app itself. */
  fun checkoutIntent(context: Context, item: SnoozeCartItem): Intent? {
    val intent = if (item.url != null) {
      Intent(Intent.ACTION_VIEW, Uri.parse(item.url)).setPackage(item.packageName)
        .takeIf { it.resolveActivity(context.packageManager) != null }
        ?: Intent(Intent.ACTION_VIEW, Uri.parse(item.url))
    } else {
      context.packageManager.getLaunchIntentForPackage(item.packageName) ?: return null
    }
    return intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
  }

  private fun receiverIntent(context: Context, action: String, itemId: String): PendingIntent {
    val intent = Intent(context, ReminderReceiver::class.java)
      .setAction(action)
      .setData(Uri.parse("snoozecart://item/$itemId")) // makes each item's PendingIntent distinct
      .putExtra(EXTRA_ITEM_ID, itemId)
    return PendingIntent.getBroadcast(
      context, itemId.hashCode(), intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
  }

  private fun ensureChannel(context: Context) {
    if (Build.VERSION.SDK_INT < 26) return
    val channel = NotificationChannel(
      CHANNEL_ID, context.getString(R.string.snoozecart_channel_name), NotificationManager.IMPORTANCE_DEFAULT,
    )
    context.getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
  }
}
