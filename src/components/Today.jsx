import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import RichTextEditor from './RichTextEditor'

const SESSION_TYPE_COLORS = {
  grammar:      'bg-blue-100 text-blue-800',
  speaking:     'bg-emerald-100 text-emerald-800',
  writing:      'bg-amber-100 text-amber-800',
  listening:    'bg-violet-100 text-violet-800',
  review:       'bg-orange-100 text-orange-800',
  long_session: 'bg-rose-100 text-rose-800',
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function extractLinks(resources) {
  if (!resources) return []
  const links = []

  function walk(value, key) {
    if (typeof value === 'string' && value.startsWith('http')) {
      let label
      if (typeof key === 'string' && key.endsWith('_url')) {
        label = key.slice(0, -4).replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
      } else {
        try { label = new URL(value).hostname.replace(/^www\./, '') }
        catch { label = 'Link' }
      }
      links.push({ label, url: value })
    } else if (Array.isArray(value)) {
      value.forEach((item, i) => walk(item, i))
    } else if (value && typeof value === 'object') {
      Object.entries(value).forEach(([k, v]) => walk(v, k))
    }
  }

  walk(resources, '')
  return links
}

function nowHHMM() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** Treat an empty Tiptap paragraph as no content. */
function normalizeNotes(html) {
  if (!html || html.trim() === '<p></p>') return null
  return html
}

/** A lesson is only "done" if its completion row has a completed_date. */
function isDone(completion) {
  return !!completion && completion.completed_date !== null
}

// ─── Today (screen) ───────────────────────────────────────────────────────────

export default function Today() {
  const today      = new Date()
  const todayStr   = today.toISOString().split('T')[0]
  const dayOfWeek  = today.getDay()

  // ── Data
  const [lessons,     setLessons]     = useState([])
  const [scheduled,   setScheduled]   = useState({}) // lesson_id → session row
  const [completions, setCompletions] = useState({}) // lesson_id → completion row (may be a draft)
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState(null)
  const [pendingTime, setPendingTime] = useState({}) // lesson_id → "HH:MM"
  const [saving,      setSaving]      = useState({}) // lesson_id → bool

  // ── Active-session state (one lesson at a time)
  const [activeLessonId, setActiveLessonId] = useState(null)
  const [sessionStart,   setSessionStart]   = useState(null)  // Date
  const [notes,          setNotes]          = useState('')     // live HTML from editor
  // 'hidden' → Take Notes not yet clicked
  // 'editing' → editor open
  // 'saved'   → editor closed, content persisted to DB as a draft
  const [notesMode,  setNotesMode] = useState('hidden')
  const [editorKey,  setEditorKey] = useState(0)              // force-remount editor

  // ── Fetch ─────────────────────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // Step 1 — lessons + scheduled sessions in parallel
      const [
        { data: lessonsData,  error: le },
        { data: sessionsData, error: se },
      ] = await Promise.all([
        supabase.from('lessons').select('*').eq('day_of_week', dayOfWeek).order('created_at'),
        supabase.from('scheduled_sessions').select('*').eq('scheduled_date', todayStr),
      ])
      if (le) throw le
      if (se) throw se

      setLessons(lessonsData ?? [])

      const scheduledMap = {}
      ;(sessionsData ?? []).forEach(s => { scheduledMap[s.lesson_id] = s })
      setScheduled(scheduledMap)

      const times = {}
      ;(sessionsData ?? []).forEach(s => {
        if (s.start_time) times[s.lesson_id] = s.start_time.slice(0, 5)
      })
      setPendingTime(times)

      // Step 2 — completions: rows for today's lessons with a date matching today
      // OR with no date yet (notes saved mid-session, not yet completed).
      const lessonIds = (lessonsData ?? []).map(l => l.id)
      const completionsMap = {}
      if (lessonIds.length > 0) {
        const { data: completionsData, error: ce } = await supabase
          .from('completions')
          .select('*')
          .in('lesson_id', lessonIds)
          .or(`completed_date.eq.${todayStr},completed_date.is.null`)
        if (ce) throw ce
        ;(completionsData ?? []).forEach(c => { completionsMap[c.lesson_id] = c })
      }
      setCompletions(completionsMap)

      // Step 3 — restore ongoing session if user refreshed mid-session
      const ongoingSession = (sessionsData ?? []).find(s => s.is_ongoing)
      if (ongoingSession) {
        setActiveLessonId(ongoingSession.lesson_id)
        if (ongoingSession.start_time) {
          const [h, m] = ongoingSession.start_time.split(':')
          const t = new Date()
          t.setHours(+h, +m, 0, 0)
          setSessionStart(t)
        }
        // Restore notes from the draft completion, if one was already saved
        const draft = completionsMap[ongoingSession.lesson_id]
        if (draft && draft.completed_date === null && draft.notes) {
          setNotes(draft.notes)
          setNotesMode('saved')
          setEditorKey(k => k + 1) // ensure editor is re-seeded on next open
        }
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [dayOfWeek, todayStr])

  useEffect(() => { fetchData() }, [fetchData])

  // ── Handlers ──────────────────────────────────────────────────────────────

  async function handleStart(lesson) {
    const timeStr = nowHHMM()
    setSaving(p => ({ ...p, [lesson.id]: true }))
    try {
      const existing = scheduled[lesson.id]
      let result
      if (existing) {
        const { data, error: err } = await supabase
          .from('scheduled_sessions')
          .update({ start_time: timeStr, is_ongoing: true })
          .eq('id', existing.id)
          .select().single()
        if (err) throw err
        result = data
      } else {
        const { data, error: err } = await supabase
          .from('scheduled_sessions')
          .insert({ lesson_id: lesson.id, scheduled_date: todayStr, start_time: timeStr, is_ongoing: true })
          .select().single()
        if (err) throw err
        result = data
      }
      setScheduled(p => ({ ...p, [lesson.id]: result }))
      setPendingTime(p => ({ ...p, [lesson.id]: timeStr }))
      setActiveLessonId(lesson.id)
      setSessionStart(new Date())
      setNotes('')
      setNotesMode('hidden')
      setEditorKey(k => k + 1)
    } catch (err) {
      alert('Could not start session: ' + err.message)
    } finally {
      setSaving(p => ({ ...p, [lesson.id]: false }))
    }
  }

  /**
   * Persists current notes to the completions table WITHOUT a completed_date.
   * Creates a draft row on first save; updates it on subsequent saves.
   * Only ever called for the active lesson.
   */
  async function handleSaveNotes() {
    if (!activeLessonId) return
    const finalNotes = normalizeNotes(notes)
    setSaving(p => ({ ...p, [activeLessonId]: true }))
    try {
      const existing = completions[activeLessonId]
      if (existing) {
        // Update the draft (may or may not already have a completed_date — but
        // we never call Save Notes after the lesson is done, so it's always a draft)
        const { data, error: err } = await supabase
          .from('completions')
          .update({ notes: finalNotes })
          .eq('id', existing.id)
          .select().single()
        if (err) throw err
        setCompletions(p => ({ ...p, [activeLessonId]: data }))
      } else {
        // First save: insert a draft completion with no completed_date
        const { data, error: err } = await supabase
          .from('completions')
          .insert({ lesson_id: activeLessonId, notes: finalNotes })
          .select().single()
        if (err) throw err
        setCompletions(p => ({ ...p, [activeLessonId]: data }))
      }
      setNotesMode('saved')
    } catch (err) {
      alert('Could not save notes: ' + err.message)
    } finally {
      setSaving(p => ({ ...p, [activeLessonId]: false }))
    }
  }

  async function handleMarkComplete(lesson) {
    const isActiveLesson  = activeLessonId === lesson.id
    // Prefer the live editor state for notes; fall back to what's in the draft row.
    const currentNotes    = isActiveLesson ? normalizeNotes(notes) : null
    const durationMinutes = isActiveLesson && sessionStart
      ? Math.max(1, Math.round((Date.now() - sessionStart.getTime()) / 60000))
      : null

    setSaving(p => ({ ...p, [lesson.id]: true }))
    try {
      const draft = completions[lesson.id] // draft row (completed_date = null), or undefined
      let completion

      if (draft) {
        // Stamp completed_date onto the existing draft row.
        // Use live notes if available, otherwise keep whatever was already saved.
        const { data, error: ce } = await supabase
          .from('completions')
          .update({
            completed_date:   todayStr,
            notes:            currentNotes ?? draft.notes,
            duration_minutes: durationMinutes ?? draft.duration_minutes,
          })
          .eq('id', draft.id)
          .select().single()
        if (ce) throw ce
        completion = data
      } else {
        // No draft — insert a fresh, fully-formed completion row.
        const { data, error: ce } = await supabase
          .from('completions')
          .insert({ lesson_id: lesson.id, completed_date: todayStr, notes: currentNotes, duration_minutes: durationMinutes })
          .select().single()
        if (ce) throw ce
        completion = data
      }

      // Clear is_ongoing on the session record
      const session = scheduled[lesson.id]
      if (session?.is_ongoing) {
        const { error: se } = await supabase
          .from('scheduled_sessions')
          .update({ is_ongoing: false })
          .eq('id', session.id)
        if (se) throw se
        setScheduled(p => ({ ...p, [lesson.id]: { ...session, is_ongoing: false } }))
      }

      setCompletions(p => ({ ...p, [lesson.id]: completion }))

      if (isActiveLesson) {
        setActiveLessonId(null)
        setSessionStart(null)
        setNotes('')
        setNotesMode('hidden')
      }
    } catch (err) {
      alert('Could not mark complete: ' + err.message)
    } finally {
      setSaving(p => ({ ...p, [lesson.id]: false }))
    }
  }

  async function handleRestart(lesson) {
    const completion = completions[lesson.id]
    if (!completion) return
    setSaving(p => ({ ...p, [lesson.id]: true }))
    try {
      const { error: de } = await supabase.from('completions').delete().eq('id', completion.id)
      if (de) throw de

      // Ensure is_ongoing is false (defensive — it should already be after Mark Complete)
      const session = scheduled[lesson.id]
      if (session) {
        await supabase.from('scheduled_sessions').update({ is_ongoing: false }).eq('id', session.id)
        setScheduled(p => ({ ...p, [lesson.id]: { ...session, is_ongoing: false } }))
      }

      setCompletions(p => { const n = { ...p }; delete n[lesson.id]; return n })
      setActiveLessonId(null)
      setSessionStart(null)
      setNotes('')
      setNotesMode('hidden')
      setEditorKey(k => k + 1)
    } catch (err) {
      alert('Could not restart: ' + err.message)
    } finally {
      setSaving(p => ({ ...p, [lesson.id]: false }))
    }
  }

  async function handleSaveTime(lesson, time) {
    setSaving(p => ({ ...p, [lesson.id]: true }))
    try {
      const existing = scheduled[lesson.id]
      let result
      if (existing) {
        const { data, error: err } = await supabase
          .from('scheduled_sessions')
          .update({ start_time: time || null })
          .eq('id', existing.id)
          .select().single()
        if (err) throw err
        result = data
      } else {
        const { data, error: err } = await supabase
          .from('scheduled_sessions')
          .insert({ lesson_id: lesson.id, scheduled_date: todayStr, start_time: time || null })
          .select().single()
        if (err) throw err
        result = data
      }
      setScheduled(p => ({ ...p, [lesson.id]: result }))
    } catch (err) {
      alert('Could not save time: ' + err.message)
    } finally {
      setSaving(p => ({ ...p, [lesson.id]: false }))
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  const formattedDate = today.toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  // Focused mode: a session is in progress and has not yet been marked complete.
  const activeCompletion  = activeLessonId ? completions[activeLessonId] : null
  const activeIsCompleted = isDone(activeCompletion)
  const focusedMode       = activeLessonId !== null && !activeIsCompleted
  const visibleLessons    = focusedMode
    ? lessons.filter(l => l.id === activeLessonId)
    : lessons

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading today&rsquo;s lessons…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <strong>Error:</strong> {error}
          <button onClick={fetchData} className="ml-3 underline hover:no-underline">Retry</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Today</h1>
        <p className="text-sm text-gray-500 mt-0.5">{formattedDate}</p>
      </header>

      {lessons.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🎉</p>
          <p className="text-gray-500">No lessons scheduled for {DAY_NAMES[dayOfWeek]}.</p>
        </div>
      ) : (
        <ul className="space-y-4 list-none p-0 m-0">
          {visibleLessons.map(lesson => {
            const isActive    = activeLessonId === lesson.id
            const completion  = completions[lesson.id]
            const isCompleted = isDone(completion)
            return (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                session={scheduled[lesson.id]}
                completion={completion}
                isActive={isActive}
                isCompleted={isCompleted}
                notesMode={isActive ? notesMode : 'hidden'}
                notes={isActive ? notes : ''}
                editorKey={editorKey}
                onNotesChange={setNotes}
                onTakeNotes={() => { setEditorKey(k => k + 1); setNotesMode('editing') }}
                onSaveNotes={handleSaveNotes}
                time={pendingTime[lesson.id] ?? ''}
                onTimeChange={t => setPendingTime(p => ({ ...p, [lesson.id]: t }))}
                onSaveTime={t => handleSaveTime(lesson, t)}
                isSaving={!!saving[lesson.id]}
                onStart={() => handleStart(lesson)}
                onMarkComplete={() => handleMarkComplete(lesson)}
                onRestart={() => handleRestart(lesson)}
              />
            )
          })}
        </ul>
      )}
    </div>
  )
}

// ─── LessonCard ───────────────────────────────────────────────────────────────

function LessonCard({
  lesson, session, completion,
  isActive, isCompleted,
  notesMode, notes, editorKey,
  onNotesChange, onTakeNotes, onSaveNotes,
  time, onTimeChange, onSaveTime,
  isSaving, onStart, onMarkComplete, onRestart,
}) {
  const links     = extractLinks(lesson.resources)
  const badgeColor = SESSION_TYPE_COLORS[lesson.session_type] ?? 'bg-gray-100 text-gray-700'
  const savedTime  = session?.start_time ? session.start_time.slice(0, 5) : ''
  const timeChanged = time !== savedTime

  // Which notes to display read-only:
  // • completed lesson  → use the notes stored in the DB completion row
  // • active, saved     → use the live local state (may be ahead of DB after edits)
  const readonlyNotes    = isCompleted ? completion?.notes : (notesMode === 'saved' ? notes : null)
  const showNotesEditor  = isActive && !isCompleted && notesMode === 'editing'
  const showReadonlyNotes = !!readonlyNotes && !showNotesEditor

  return (
    <li
      className={[
        'rounded-2xl border p-4 transition-all duration-200',
        isCompleted
          ? 'border-green-200 bg-green-50'
          : isActive
            ? 'border-indigo-200 bg-white shadow-md'
            : 'border-gray-200 bg-white shadow-sm',
      ].join(' ')}
    >
      {/* ── Badges ──────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${badgeColor}`}>
          {lesson.session_type.replace('_', ' ')}
        </span>
        {lesson.grammar_week != null && (
          <span className="text-xs text-gray-400 font-medium">Week {lesson.grammar_week}</span>
        )}
        {isActive && !isCompleted && (
          <span className="ml-auto flex items-center gap-1 text-xs font-semibold text-indigo-600">
            <PulseIcon /> In progress
          </span>
        )}
        {isCompleted && (
          <span className="ml-auto flex items-center gap-1 text-xs font-semibold text-green-700">
            <CheckIcon className="w-3.5 h-3.5" /> Completed
          </span>
        )}
      </div>

      {/* ── Title & description ──────────────────────────────────── */}
      <h2 className={`font-semibold text-base leading-snug mb-1 ${isCompleted ? 'text-gray-500' : 'text-gray-900'}`}>
        {lesson.title}
      </h2>
      {lesson.description && (
        <p className="text-sm text-gray-500 leading-relaxed mb-3">{lesson.description}</p>
      )}

      {/* ── Resource links ───────────────────────────────────────── */}
      {links.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {links.map(({ label, url }, i) => (
            <a
              key={i}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100 hover:text-indigo-800 px-2.5 py-1 rounded-full transition-colors"
            >
              <ExternalLinkIcon className="w-3 h-3 shrink-0" />
              {label}
            </a>
          ))}
        </div>
      )}

      {/* ── Time picker ─────────────────────────────────────────── */}
      {!isCompleted && (
        <div className="flex items-center gap-2 mb-4">
          <label className="text-xs text-gray-400 shrink-0 select-none">Start time</label>
          <input
            type="time"
            value={time}
            readOnly={isActive}
            onChange={isActive ? undefined : e => onTimeChange(e.target.value)}
            className={`text-sm border rounded-lg px-2 py-1 min-w-0 focus:outline-none focus:ring-2 focus:ring-indigo-300 ${
              isActive
                ? 'border-gray-200 bg-gray-50 text-gray-500 cursor-default'
                : 'border-gray-200 bg-white text-gray-700'
            }`}
          />
          {!isActive && timeChanged && (
            <button
              onClick={() => onSaveTime(time)}
              disabled={isSaving}
              className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 transition-colors shrink-0"
            >
              {session ? 'Update' : 'Set'}
            </button>
          )}
          {!isActive && !timeChanged && session?.start_time && (
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <CheckIcon className="w-3 h-3 text-green-500" /> Saved
            </span>
          )}
        </div>
      )}

      {/* ── Notes area ──────────────────────────────────────────── */}
      {showNotesEditor && (
        <div className="mb-4">
          <RichTextEditor
            key={editorKey}
            initialContent={notes}
            onUpdate={onNotesChange}
          />
        </div>
      )}
      {showReadonlyNotes && (
        <div
          className="mb-4 rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-700 notes-readonly"
          dangerouslySetInnerHTML={{ __html: readonlyNotes }}
        />
      )}

      {/* ── Action buttons ───────────────────────────────────────── */}
      {isCompleted ? (
        <button
          onClick={onRestart}
          disabled={isSaving}
          className="w-full py-2.5 rounded-xl border border-gray-300 text-sm text-gray-600 bg-white hover:bg-gray-50 active:bg-gray-100 disabled:opacity-50 transition-colors font-medium"
        >
          {isSaving ? 'Resetting…' : 'Restart'}
        </button>
      ) : (
        <div className="flex flex-col gap-2">
          {/* Notes toggle — only visible after Start */}
          {isActive && (
            notesMode === 'editing' ? (
              <button
                onClick={onSaveNotes}
                disabled={isSaving}
                className="w-full py-2.5 rounded-xl border border-indigo-300 bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100 active:bg-indigo-200 disabled:opacity-50 transition-colors"
              >
                {isSaving ? 'Saving…' : 'Save Notes'}
              </button>
            ) : (
              <button
                onClick={onTakeNotes}
                disabled={isSaving}
                className="w-full py-2.5 rounded-xl border border-gray-300 text-sm text-gray-600 bg-white hover:bg-gray-50 active:bg-gray-100 disabled:opacity-50 transition-colors font-medium"
              >
                {notesMode === 'saved' ? 'Edit Notes' : 'Take Notes'}
              </button>
            )
          )}

          {/* Mark complete — always visible when not yet done */}
          <button
            onClick={onMarkComplete}
            disabled={isSaving}
            className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 transition-colors"
          >
            {isSaving ? 'Saving…' : 'Mark complete'}
          </button>

          {/* Start — only visible when session hasn't begun */}
          {!isActive && (
            <button
              onClick={onStart}
              disabled={isSaving}
              className="w-full py-2.5 rounded-xl border border-gray-300 text-sm text-gray-700 bg-white hover:bg-gray-50 active:bg-gray-100 disabled:opacity-50 transition-colors font-medium flex items-center justify-center gap-2"
            >
              <PlayIcon className="w-4 h-4 text-indigo-500" />
              {isSaving ? 'Starting…' : 'Start'}
            </button>
          )}
        </div>
      )}
    </li>
  )
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function CheckIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  )
}

function ExternalLinkIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
  )
}

function PlayIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  )
}

function PulseIcon() {
  return (
    <span className="relative flex h-2 w-2">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
      <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600" />
    </span>
  )
}
