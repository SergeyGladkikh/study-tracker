import { supabase } from './supabase'

const ENABLED_KEY = 'study_reminders_enabled'

// Active timeout IDs — cleared on each reschedule
const pending = []

export function remindersEnabled() {
  return (
    localStorage.getItem(ENABLED_KEY) === 'true' &&
    'Notification' in window &&
    Notification.permission === 'granted'
  )
}

export async function enableReminders() {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    return { ok: false, reason: 'Notifications are not supported in this browser.' }
  }

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    return { ok: false, reason: 'Notification permission was denied.' }
  }

  try {
    await navigator.serviceWorker.register('/sw.js')
  } catch {
    return { ok: false, reason: 'Could not register the notification service.' }
  }

  localStorage.setItem(ENABLED_KEY, 'true')
  return { ok: true }
}

export function disableReminders() {
  localStorage.setItem(ENABLED_KEY, 'false')
  clearPending()
}

function clearPending() {
  pending.forEach(id => clearTimeout(id))
  pending.length = 0
}

function toDateStr(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export async function scheduleRemindersForToday() {
  if (!remindersEnabled()) return

  clearPending()

  const todayStr = toDateStr(new Date())
  const now = Date.now()

  const { data: sessions } = await supabase
    .from('scheduled_sessions')
    .select('*, lesson:lessons(id, title, session_type)')
    .eq('scheduled_date', todayStr)

  if (!sessions?.length) return

  const lessonIds = sessions.map(s => s.lesson_id)

  const { data: completions } = await supabase
    .from('completions')
    .select('lesson_id')
    .in('lesson_id', lessonIds)
    .eq('completed_date', todayStr)

  const completedIds = new Set((completions ?? []).map(c => c.lesson_id))

  for (const session of sessions) {
    if (!session.start_time) continue
    if (completedIds.has(session.lesson_id)) continue
    if (session.is_ongoing) continue

    const [h, m] = session.start_time.split(':').map(Number)
    const target = new Date()
    target.setHours(h, m, 0, 0)
    const delay = target.getTime() - now
    if (delay <= 0) continue

    const lesson = session.lesson
    const title = 'Time to study'
    const body = lesson
      ? `${lesson.session_type.replace('_', ' ')} · ${lesson.title}`
      : 'Your session is starting now.'

    const id = setTimeout(async () => {
      // Re-check at fire time in case it was completed in the meantime
      const { data: done } = await supabase
        .from('completions')
        .select('id')
        .eq('lesson_id', session.lesson_id)
        .eq('completed_date', todayStr)
        .limit(1)

      if (!done?.length) {
        const reg = await navigator.serviceWorker.ready
        reg.showNotification(title, {
          body,
          icon: '/favicon.svg',
          badge: '/favicon.svg',
          tag: `session-${session.id}`,
          requireInteraction: true,
        })
      }
    }, delay)

    pending.push(id)
  }
}
