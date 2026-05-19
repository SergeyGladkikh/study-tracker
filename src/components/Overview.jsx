import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

const SESSION_TYPE_COLORS = {
  grammar:      'bg-blue-100 text-blue-800',
  speaking:     'bg-emerald-100 text-emerald-800',
  writing:      'bg-amber-100 text-amber-800',
  listening:    'bg-violet-100 text-violet-800',
  review:       'bg-orange-100 text-orange-800',
  long_session: 'bg-rose-100 text-rose-800',
}

const DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function getMondayOf(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const day = d.getDay()
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day))
  return d
}

function addDays(date, n) {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

function toDateStr(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

function todayStr() {
  return toDateStr(new Date())
}

function getStatus(session, completionsMap) {
  const key = `${session.lesson_id}_${session.scheduled_date}`
  if (completionsMap[key]?.completed_date) return 'completed'
  if (session.is_ongoing) return 'ongoing'
  return 'not_started'
}

// Returns the relevant completion for a session: dated completion for completed
// sessions, draft (null completed_date) for ongoing ones.
function getCompletion(session, status, completionsMap) {
  if (status === 'completed') return completionsMap[`${session.lesson_id}_${session.scheduled_date}`] ?? null
  if (status === 'ongoing')   return completionsMap[`${session.lesson_id}_draft`] ?? null
  return null
}

// ─── Overview ─────────────────────────────────────────────────────────────────

export default function Overview() {
  const [weekStart, setWeekStart] = useState(() => getMondayOf(new Date()))
  const [sessions, setSessions] = useState([])
  const [completions, setCompletions] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Detail panel
  const [detailTarget, setDetailTarget] = useState(null) // { session, lesson, completion, status }

  // Modals spawned from the detail panel
  const [rescheduleTarget, setRescheduleTarget] = useState(null)
  const [newSessionDate, setNewSessionDate] = useState(null)

  const weekEnd = addDays(weekStart, 6)
  const startStr = toDateStr(weekStart)
  const endStr   = toDateStr(weekEnd)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data: sessData, error: se } = await supabase
        .from('scheduled_sessions')
        .select('*, lesson:lessons(*)')
        .gte('scheduled_date', startStr)
        .lte('scheduled_date', endStr)
        .order('scheduled_date')
        .order('start_time', { nullsFirst: true })
      if (se) throw se

      const fetched = sessData ?? []
      setSessions(fetched)

      const lessonIds = [...new Set(fetched.map(s => s.lesson_id))]
      const dates     = [...new Set(fetched.map(s => s.scheduled_date))]
      const compMap   = {}

      if (lessonIds.length > 0) {
        // Fetch both dated completions (for completed sessions) and null-date
        // drafts (for ongoing sessions that have notes saved mid-session).
        const orFilter = dates.length > 0
          ? `completed_date.in.(${dates.join(',')}),completed_date.is.null`
          : 'completed_date.is.null'

        const { data: compData, error: ce } = await supabase
          .from('completions')
          .select('*')
          .in('lesson_id', lessonIds)
          .or(orFilter)
        if (ce) throw ce

        ;(compData ?? []).forEach(c => {
          if (c.completed_date) {
            compMap[`${c.lesson_id}_${c.completed_date}`] = c
          } else {
            compMap[`${c.lesson_id}_draft`] = c
          }
        })
      }
      setCompletions(compMap)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [startStr, endStr])

  useEffect(() => { fetchData() }, [fetchData])

  const byDate = {}
  sessions.forEach(s => { ;(byDate[s.scheduled_date] ??= []).push(s) })
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const weekLabel = (() => {
    const s = weekStart.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
    const e = weekEnd.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    return `${s} – ${e}`
  })()

  function openDetail(session) {
    const status     = getStatus(session, completions)
    const completion = getCompletion(session, status, completions)
    setDetailTarget({ session, lesson: session.lesson, completion, status })
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-500">Loading overview…</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <strong>Error:</strong> {error}
        <button onClick={fetchData} className="ml-3 underline hover:no-underline">Retry</button>
      </div>
    </div>
  )

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <header className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Overview</h1>
      </header>

      {/* Week navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setWeekStart(prev => addDays(prev, -7))}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 text-lg transition-colors"
          aria-label="Previous week"
        >
          ‹
        </button>
        <span className="text-sm font-medium text-gray-700">{weekLabel}</span>
        <button
          onClick={() => setWeekStart(prev => addDays(prev, 7))}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 text-lg transition-colors"
          aria-label="Next week"
        >
          ›
        </button>
      </div>

      {/* Day rows */}
      <div className="space-y-2">
        {days.map(day => {
          const dateStr    = toDateStr(day)
          const daySessions = byDate[dateStr] ?? []
          const isToday    = dateStr === todayStr()
          const dayIdx     = day.getDay()

          return (
            <div
              key={dateStr}
              className={[
                'rounded-2xl border p-3',
                isToday ? 'border-indigo-200 bg-indigo-50/40' : 'border-gray-200 bg-white',
              ].join(' ')}
            >
              {/* Day header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-semibold ${isToday ? 'text-indigo-700' : 'text-gray-700'}`}>
                    {DAY_FULL[dayIdx]}
                  </span>
                  <span className={`text-xs ${isToday ? 'text-indigo-400' : 'text-gray-400'}`}>
                    {day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    {isToday && <span className="ml-1 font-medium">· Today</span>}
                  </span>
                </div>
                {daySessions.length === 0 && dateStr >= todayStr() && (
                  <button
                    onClick={() => setNewSessionDate(dateStr)}
                    className="text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-full transition-colors font-medium"
                  >
                    + Schedule
                  </button>
                )}
              </div>

              {/* Sessions */}
              {daySessions.length === 0 ? (
                <p className="text-xs text-gray-400 pl-0.5">No session scheduled</p>
              ) : (
                <div className="space-y-1">
                  {daySessions.map(session => {
                    const status     = getStatus(session, completions)
                    const lesson     = session.lesson
                    const badgeColor = SESSION_TYPE_COLORS[lesson?.session_type] ?? 'bg-gray-100 text-gray-700'
                    const completion = getCompletion(session, status, completions)
                    const hasNotes   = !!completion?.notes

                    return (
                      <button
                        key={session.id}
                        onClick={() => openDetail(session)}
                        className="w-full flex items-center gap-2.5 rounded-xl px-2 py-2 hover:bg-gray-50 active:bg-gray-100 transition-colors text-left"
                      >
                        <StatusDot status={status} />

                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${badgeColor}`}>
                          {lesson?.session_type?.replace('_', ' ') ?? '—'}
                        </span>

                        <span className={`text-sm flex-1 min-w-0 truncate ${status === 'completed' ? 'text-gray-400' : 'text-gray-800'}`}>
                          {lesson?.title ?? '—'}
                        </span>

                        <div className="shrink-0 flex items-center gap-1.5">
                          {status === 'completed' && (
                            <span className="text-xs text-green-600 font-medium">
                              {session.start_time ? session.start_time.slice(0, 5) : ''}
                              {completion?.duration_minutes ? ` · ${completion.duration_minutes} min` : ''}
                            </span>
                          )}
                          {status === 'ongoing' && (
                            <span className="text-xs text-yellow-600 font-medium">In progress</span>
                          )}
                          {status === 'not_started' && session.start_time && (
                            <span className="text-xs text-gray-400">{session.start_time.slice(0, 5)}</span>
                          )}
                          {hasNotes && <NotesIcon />}
                          <ChevronRightIcon />
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Session detail panel */}
      {detailTarget && (
        <SessionDetailPanel
          session={detailTarget.session}
          lesson={detailTarget.lesson}
          completion={detailTarget.completion}
          status={detailTarget.status}
          onClose={() => setDetailTarget(null)}
          onReschedule={() => {
            setRescheduleTarget({ session: detailTarget.session, lesson: detailTarget.lesson })
            setDetailTarget(null)
          }}
        />
      )}

      {/* Reschedule modal */}
      {rescheduleTarget && (
        <RescheduleModal
          session={rescheduleTarget.session}
          lesson={rescheduleTarget.lesson}
          onClose={() => setRescheduleTarget(null)}
          onSave={async (newDate, newTime) => {
            const { error: err } = await supabase
              .from('scheduled_sessions')
              .update({ scheduled_date: newDate, start_time: newTime || null })
              .eq('id', rescheduleTarget.session.id)
            if (err) throw err
            setRescheduleTarget(null)
            fetchData()
          }}
        />
      )}

      {/* Schedule new modal */}
      {newSessionDate && (
        <ScheduleNewModal
          date={newSessionDate}
          onClose={() => setNewSessionDate(null)}
          onSave={async (lessonId, time) => {
            const { error: err } = await supabase
              .from('scheduled_sessions')
              .insert({ lesson_id: lessonId, scheduled_date: newSessionDate, start_time: time || null })
            if (err) throw err
            setNewSessionDate(null)
            fetchData()
          }}
        />
      )}
    </div>
  )
}

// ─── SessionDetailPanel ───────────────────────────────────────────────────────

function SessionDetailPanel({ session, lesson, completion, status, onClose, onReschedule }) {
  const badgeColor = SESSION_TYPE_COLORS[lesson?.session_type] ?? 'bg-gray-100 text-gray-700'
  const typeLabel  = lesson?.session_type?.replace('_', ' ') ?? ''

  const dateLabel = new Date(`${session.scheduled_date}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  const statusLabel = { completed: 'Completed', ongoing: 'In progress', not_started: 'Not started' }[status]
  const statusColor = { completed: 'text-green-700', ongoing: 'text-yellow-700', not_started: 'text-gray-500' }[status]

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 inset-x-0 z-50 flex flex-col bg-white rounded-t-2xl shadow-2xl max-h-[82vh]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-gray-200" />
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto px-5 pt-3 pb-6">

          {/* Header row */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${badgeColor}`}>
                  {typeLabel}
                </span>
                <StatusDot status={status} />
                <span className={`text-xs font-medium ${statusColor}`}>{statusLabel}</span>
              </div>
              <h2 className="text-base font-bold text-gray-900 leading-snug">{lesson?.title}</h2>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 text-xl leading-none transition-colors shrink-0 mt-0.5"
            >
              ×
            </button>
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 mb-5 text-xs text-gray-500">
            <span>{dateLabel}</span>
            {session.start_time && (
              <span>
                {status === 'completed' ? 'Started at' : 'Scheduled for'}{' '}
                <span className="font-medium text-gray-700">{session.start_time.slice(0, 5)}</span>
              </span>
            )}
            {completion?.duration_minutes && (
              <span>
                Duration{' '}
                <span className="font-medium text-gray-700">{completion.duration_minutes} min</span>
              </span>
            )}
          </div>

          {/* Notes */}
          {completion?.notes ? (
            <section className="mb-5">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Notes</h3>
              <div
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 notes-readonly"
                dangerouslySetInnerHTML={{ __html: completion.notes }}
              />
            </section>
          ) : status !== 'not_started' ? (
            <section className="mb-5">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Notes</h3>
              <p className="text-sm text-gray-400 italic">No notes captured for this session.</p>
            </section>
          ) : null}

          {/* Actions */}
          {status === 'not_started' && (
            <button
              onClick={onReschedule}
              className="w-full py-2.5 rounded-xl border border-gray-300 text-sm text-gray-600 bg-white hover:bg-gray-50 active:bg-gray-100 transition-colors font-medium flex items-center justify-center gap-2"
            >
              <PencilIcon />
              Reschedule
            </button>
          )}
        </div>
      </div>
    </>
  )
}

// ─── StatusDot ────────────────────────────────────────────────────────────────

function StatusDot({ status }) {
  const cls = {
    completed:   'bg-green-500',
    ongoing:     'bg-yellow-400',
    not_started: 'bg-gray-300',
  }[status]
  return <span className={`inline-block w-2 h-2 rounded-full shrink-0 ${cls}`} />
}

// ─── RescheduleModal ──────────────────────────────────────────────────────────

function RescheduleModal({ session, lesson, onClose, onSave }) {
  const [date, setDate] = useState(session.scheduled_date)
  const [time, setTime] = useState(session.start_time?.slice(0, 5) ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  async function handleSave() {
    setSaving(true)
    setError(null)
    try {
      await onSave(date, time)
    } catch (e) {
      setError(e.message)
      setSaving(false)
    }
  }

  const typeLabel  = lesson?.session_type?.replace('_', ' ') ?? ''
  const badgeColor = SESSION_TYPE_COLORS[lesson?.session_type] ?? 'bg-gray-100 text-gray-700'

  return (
    <Modal title="Reschedule Session" onClose={onClose}>
      <div className="flex items-center gap-2 mb-5">
        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${badgeColor}`}>{typeLabel}</span>
        <span className="text-sm font-medium text-gray-800">{lesson?.title}</span>
      </div>

      <label className="block text-xs font-medium text-gray-500 mb-1">New date</label>
      <input
        type="date"
        value={date}
        onChange={e => setDate(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-300"
      />

      <label className="block text-xs font-medium text-gray-500 mb-1">
        Start time <span className="font-normal text-gray-400">(optional)</span>
      </label>
      <input
        type="time"
        value={time}
        onChange={e => setTime(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mb-5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
      />

      {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

      <div className="flex gap-2">
        <button
          onClick={onClose}
          className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-600 bg-white hover:bg-gray-50 active:bg-gray-100 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving || !date}
          className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </Modal>
  )
}

// ─── ScheduleNewModal ─────────────────────────────────────────────────────────

function ScheduleNewModal({ date, onClose, onSave }) {
  const dayOfWeek = new Date(`${date}T00:00:00`).getDay()
  const [lessons, setLessons] = useState([])
  const [selectedLesson, setSelectedLesson] = useState(null)
  const [time, setTime] = useState('')
  const [loadingLessons, setLoadingLessons] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    supabase
      .from('lessons')
      .select('*')
      .eq('day_of_week', dayOfWeek)
      .order('created_at')
      .then(({ data, error: e }) => {
        if (e) { setError(e.message); setLoadingLessons(false); return }
        const ls = data ?? []
        setLessons(ls)
        if (ls.length === 1) setSelectedLesson(ls[0])
        setLoadingLessons(false)
      })
  }, [dayOfWeek])

  async function handleSave() {
    if (!selectedLesson) return
    setSaving(true)
    setError(null)
    try {
      await onSave(selectedLesson.id, time)
    } catch (e) {
      setError(e.message)
      setSaving(false)
    }
  }

  const dateLabel = new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  })

  return (
    <Modal title="Schedule Session" onClose={onClose}>
      <p className="text-sm text-gray-500 mb-5">{dateLabel}</p>

      {loadingLessons ? (
        <p className="text-sm text-gray-400 mb-4">Loading lessons…</p>
      ) : lessons.length === 0 ? (
        <p className="text-sm text-gray-500 mb-4">No lessons defined for {DAY_FULL[dayOfWeek]}.</p>
      ) : (
        <>
          <label className="block text-xs font-medium text-gray-500 mb-2">Lesson</label>
          {lessons.length === 1 ? (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-sm text-indigo-700 mb-4 flex items-center gap-2">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${SESSION_TYPE_COLORS[lessons[0].session_type] ?? 'bg-gray-100 text-gray-700'}`}>
                {lessons[0].session_type.replace('_', ' ')}
              </span>
              <span className="font-medium">{lessons[0].title}</span>
            </div>
          ) : (
            <div className="space-y-1.5 mb-4">
              {lessons.map(l => (
                <button
                  key={l.id}
                  onClick={() => setSelectedLesson(l)}
                  className={[
                    'w-full text-left rounded-xl border px-3 py-2.5 text-sm transition-colors flex items-center gap-2',
                    selectedLesson?.id === l.id
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50',
                  ].join(' ')}
                >
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${SESSION_TYPE_COLORS[l.session_type] ?? 'bg-gray-100 text-gray-700'}`}>
                    {l.session_type.replace('_', ' ')}
                  </span>
                  <span>{l.title}</span>
                </button>
              ))}
            </div>
          )}

          <label className="block text-xs font-medium text-gray-500 mb-1">
            Start time <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <input
            type="time"
            value={time}
            onChange={e => setTime(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mb-5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </>
      )}

      {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

      <div className="flex gap-2">
        <button
          onClick={onClose}
          className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-600 bg-white hover:bg-gray-50 active:bg-gray-100 transition-colors"
        >
          Cancel
        </button>
        {lessons.length > 0 && (
          <button
            onClick={handleSave}
            disabled={saving || !selectedLesson}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 transition-colors"
          >
            {saving ? 'Scheduling…' : 'Schedule'}
          </button>
        )}
      </div>
    </Modal>
  )
}

// ─── Modal shell ──────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center px-4 pb-4 sm:pb-0">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 z-10">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-base font-semibold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 text-xl leading-none transition-colors"
          >
            ×
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function ChevronRightIcon() {
  return (
    <svg className="w-3.5 h-3.5 text-gray-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg className="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.5-6.5a2 2 0 012.828 2.828L11.828 15.828a4 4 0 01-2.828 1.172H7v-2a4 4 0 011.172-2.828z" />
    </svg>
  )
}

function NotesIcon() {
  return (
    <svg className="w-3 h-3 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  )
}
