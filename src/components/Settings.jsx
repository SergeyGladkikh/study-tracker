import { useState } from 'react'
import {
  remindersEnabled,
  enableReminders,
  disableReminders,
  scheduleRemindersForToday,
} from '../lib/notifications'

function notificationPermission() {
  if (!('Notification' in window)) return 'unsupported'
  return Notification.permission // 'default' | 'granted' | 'denied'
}

export default function Settings() {
  const [enabled, setEnabled] = useState(remindersEnabled)
  const [permission, setPermission] = useState(notificationPermission)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleEnable() {
    setLoading(true)
    setError(null)
    const result = await enableReminders()
    if (result.ok) {
      setEnabled(true)
      setPermission('granted')
      await scheduleRemindersForToday()
    } else {
      setPermission(notificationPermission())
      setError(result.reason)
    }
    setLoading(false)
  }

  function handleDisable() {
    disableReminders()
    setEnabled(false)
  }

  const unsupported = permission === 'unsupported'
  const denied = permission === 'denied'

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Settings</h1>
      </header>

      <section>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">
          Notifications
        </h2>

        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="px-4 py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">Study reminders</p>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                  Get notified at the scheduled start time for each session.
                  Requires the app to be open in a browser tab.
                </p>
              </div>

              <div className="shrink-0 mt-0.5">
                {unsupported ? (
                  <span className="text-xs text-gray-400">Not supported</span>
                ) : enabled ? (
                  <button
                    onClick={handleDisable}
                    className="text-xs font-medium text-gray-500 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 px-3 py-1.5 rounded-full transition-colors"
                  >
                    Disable
                  </button>
                ) : (
                  <button
                    onClick={handleEnable}
                    disabled={loading || denied}
                    className="text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 px-3 py-1.5 rounded-full transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Enabling…' : 'Enable reminders'}
                  </button>
                )}
              </div>
            </div>

            {/* Status messages below the row */}
            {enabled && (
              <div className="mt-3 flex items-center gap-1.5 text-xs text-green-700">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block shrink-0" />
                Active — reminders scheduled for today
              </div>
            )}

            {denied && !enabled && (
              <p className="mt-3 text-xs text-amber-600 leading-relaxed">
                Notifications are blocked. Open your browser&rsquo;s site settings and allow
                notifications for this page, then try again.
              </p>
            )}

            {error && (
              <p className="mt-3 text-xs text-red-500">{error}</p>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
