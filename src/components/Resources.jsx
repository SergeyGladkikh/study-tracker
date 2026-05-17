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
// Display order: Mon … Sun
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]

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

// ─── Resources (screen) ───────────────────────────────────────────────────────

export default function Resources() {
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selected, setSelected] = useState(null)

  const fetchLessons = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: e } = await supabase
        .from('lessons')
        .select('*')
        .order('day_of_week')
        .order('created_at')
      if (e) throw e
      setLessons(data ?? [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchLessons() }, [fetchLessons])

  function handleSaved(updated) {
    setLessons(prev => prev.map(l => l.id === updated.id ? updated : l))
    setSelected(updated)
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-500">Loading resources…</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <strong>Error:</strong> {error}
        <button onClick={fetchLessons} className="ml-3 underline hover:no-underline">Retry</button>
      </div>
    </div>
  )

  if (selected) return (
    <LessonDetail
      lesson={selected}
      onBack={() => setSelected(null)}
      onSaved={handleSaved}
    />
  )

  return <LessonList lessons={lessons} onSelect={setSelected} />
}

// ─── LessonList ───────────────────────────────────────────────────────────────

function LessonList({ lessons, onSelect }) {
  // Group by day_of_week in Mon–Sun order
  const byDay = {}
  lessons.forEach(l => {
    ;(byDay[l.day_of_week] ??= []).push(l)
  })

  const days = DAY_ORDER.filter(d => byDay[d])

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Resources</h1>
        <p className="text-sm text-gray-500 mt-0.5">{lessons.length} lesson{lessons.length !== 1 ? 's' : ''}</p>
      </header>

      <div className="space-y-5">
        {days.map(dayIdx => (
          <section key={dayIdx}>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
              {DAY_FULL[dayIdx]}
            </h2>
            <ul className="space-y-2 list-none p-0 m-0">
              {byDay[dayIdx].map(lesson => {
                const badgeColor = SESSION_TYPE_COLORS[lesson.session_type] ?? 'bg-gray-100 text-gray-700'
                return (
                  <li key={lesson.id}>
                    <button
                      onClick={() => onSelect(lesson)}
                      className="w-full text-left rounded-2xl border border-gray-200 bg-white shadow-sm px-4 py-3 flex items-center gap-3 hover:border-indigo-200 hover:bg-indigo-50/30 active:bg-indigo-50 transition-colors"
                    >
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${badgeColor}`}>
                        {lesson.session_type.replace('_', ' ')}
                      </span>
                      <span className="text-sm font-medium text-gray-800 flex-1 min-w-0 truncate">
                        {lesson.title}
                      </span>
                      <ChevronRightIcon />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

// ─── LessonDetail ─────────────────────────────────────────────────────────────

function LessonDetail({ lesson, onBack, onSaved }) {
  const [editing, setEditing] = useState(false)
  const [description, setDescription] = useState(lesson.description ?? '')
  const [resourcesJson, setResourcesJson] = useState(
    lesson.resources != null ? JSON.stringify(lesson.resources, null, 2) : ''
  )
  const [jsonError, setJsonError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const [completionCount, setCompletionCount] = useState(null)
  const [countLoading, setCountLoading] = useState(true)

  // Reset edit state when lesson changes
  useEffect(() => {
    setEditing(false)
    setDescription(lesson.description ?? '')
    setResourcesJson(lesson.resources != null ? JSON.stringify(lesson.resources, null, 2) : '')
    setJsonError(null)
    setSaveError(null)
  }, [lesson.id])

  // Fetch completion count for this session_type
  useEffect(() => {
    let cancelled = false
    setCountLoading(true)
    async function load() {
      try {
        // All lesson IDs of the same session_type
        const { data: sameType, error: e1 } = await supabase
          .from('lessons')
          .select('id')
          .eq('session_type', lesson.session_type)
        if (e1) throw e1

        const ids = (sameType ?? []).map(l => l.id)
        if (ids.length === 0) { if (!cancelled) setCompletionCount(0); return }

        const { count, error: e2 } = await supabase
          .from('completions')
          .select('*', { count: 'exact', head: true })
          .in('lesson_id', ids)
          .not('completed_date', 'is', null)
        if (e2) throw e2

        if (!cancelled) setCompletionCount(count ?? 0)
      } catch {
        if (!cancelled) setCompletionCount(null)
      } finally {
        if (!cancelled) setCountLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [lesson.id, lesson.session_type])

  function handleCancel() {
    setDescription(lesson.description ?? '')
    setResourcesJson(lesson.resources != null ? JSON.stringify(lesson.resources, null, 2) : '')
    setJsonError(null)
    setSaveError(null)
    setEditing(false)
  }

  function validateJson(raw) {
    if (raw.trim() === '') return { ok: true, value: null }
    try { return { ok: true, value: JSON.parse(raw) } }
    catch (e) { return { ok: false, error: e.message } }
  }

  function handleResourcesChange(val) {
    setResourcesJson(val)
    const result = validateJson(val)
    setJsonError(result.ok ? null : result.error)
  }

  async function handleSave() {
    const parsed = validateJson(resourcesJson)
    if (!parsed.ok) { setJsonError(parsed.error); return }

    setSaving(true)
    setSaveError(null)
    try {
      const { data, error: e } = await supabase
        .from('lessons')
        .update({ description: description || null, resources: parsed.value })
        .eq('id', lesson.id)
        .select()
        .single()
      if (e) throw e
      setEditing(false)
      onSaved(data)
    } catch (e) {
      setSaveError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const badgeColor = SESSION_TYPE_COLORS[lesson.session_type] ?? 'bg-gray-100 text-gray-700'
  const links = extractLinks(lesson.resources)
  const typeLabel = lesson.session_type.replace('_', ' ')

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={onBack}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 shrink-0 transition-colors"
          aria-label="Back"
        >
          <ChevronLeftIcon />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${badgeColor}`}>
              {typeLabel}
            </span>
            <span className="text-xs text-gray-400">{DAY_FULL[lesson.day_of_week]}</span>
          </div>
          <h1 className="text-lg font-bold text-gray-900 tracking-tight mt-0.5 leading-snug">
            {lesson.title}
          </h1>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="shrink-0 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-full transition-colors"
          >
            Edit
          </button>
        )}
      </div>

      {/* Completion count */}
      <div className="mb-5">
        {countLoading ? (
          <div className="h-7 w-40 bg-gray-100 rounded-full animate-pulse" />
        ) : completionCount !== null ? (
          <div className="inline-flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-700 text-xs font-medium px-3 py-1.5 rounded-full">
            <CheckCircleIcon />
            {completionCount} {typeLabel} session{completionCount !== 1 ? 's' : ''} completed
          </div>
        ) : null}
      </div>

      {/* Description */}
      <section className="mb-5">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</h2>
        {editing ? (
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={4}
            placeholder="Add a description…"
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 resize-y focus:outline-none focus:ring-2 focus:ring-indigo-300 placeholder-gray-300"
          />
        ) : lesson.description ? (
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{lesson.description}</p>
        ) : (
          <p className="text-sm text-gray-400 italic">No description.</p>
        )}
      </section>

      {/* Resources */}
      <section className="mb-6">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Resources</h2>
        {editing ? (
          <>
            <textarea
              value={resourcesJson}
              onChange={e => handleResourcesChange(e.target.value)}
              rows={10}
              spellCheck={false}
              placeholder={'{\n  "url": "https://…"\n}'}
              className={[
                'w-full border rounded-xl px-3 py-2.5 text-xs font-mono text-gray-800 resize-y focus:outline-none focus:ring-2 focus:ring-indigo-300 placeholder-gray-300',
                jsonError ? 'border-red-300 focus:ring-red-200' : 'border-gray-200',
              ].join(' ')}
            />
            {jsonError && (
              <p className="mt-1 text-xs text-red-500">{jsonError}</p>
            )}
          </>
        ) : links.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {links.map(({ label, url }, i) => (
              <a
                key={i}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100 hover:text-indigo-800 px-2.5 py-1 rounded-full transition-colors"
              >
                <ExternalLinkIcon />
                {label}
              </a>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic">No resources.</p>
        )}
      </section>

      {/* Edit actions */}
      {editing && (
        <div className="space-y-2">
          {saveError && (
            <p className="text-xs text-red-500">{saveError}</p>
          )}
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-600 bg-white hover:bg-gray-50 active:bg-gray-100 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !!jsonError}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function ChevronRightIcon() {
  return (
    <svg className="w-4 h-4 text-gray-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  )
}

function ChevronLeftIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  )
}

function ExternalLinkIcon() {
  return (
    <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
  )
}

function CheckCircleIcon() {
  return (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}
