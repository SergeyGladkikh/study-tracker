import { useState, useEffect } from 'react'
import Today from './components/Today'
import Overview from './components/Overview'
import Resources from './components/Resources'
import Settings from './components/Settings'
import { remindersEnabled, scheduleRemindersForToday } from './lib/notifications'

export default function App() {
  const [screen, setScreen] = useState('today')

  // Re-schedule reminders on every app load if the user has them enabled
  useEffect(() => {
    if (remindersEnabled()) {
      scheduleRemindersForToday()
    }
  }, [])

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex-1 pb-16">
        {screen === 'today'     && <Today />}
        {screen === 'overview'  && <Overview />}
        {screen === 'resources' && <Resources />}
        {screen === 'settings'  && <Settings />}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex z-40">
        <NavTab label="Today"     active={screen === 'today'}     onClick={() => setScreen('today')}     icon={<CalendarDayIcon />} />
        <NavTab label="Overview"  active={screen === 'overview'}  onClick={() => setScreen('overview')}  icon={<CalendarWeekIcon />} />
        <NavTab label="Resources" active={screen === 'resources'} onClick={() => setScreen('resources')} icon={<BookIcon />} />
        <NavTab label="Settings"  active={screen === 'settings'}  onClick={() => setScreen('settings')}  icon={<GearIcon />} />
      </nav>
    </div>
  )
}

function NavTab({ label, active, onClick, icon }) {
  return (
    <button
      onClick={onClick}
      className={[
        'flex-1 flex flex-col items-center justify-center gap-1 py-3 text-xs font-medium transition-colors',
        active ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600',
      ].join(' ')}
    >
      <span className={`w-6 h-6 ${active ? 'text-indigo-600' : 'text-gray-400'}`}>{icon}</span>
      {label}
    </button>
  )
}

function CalendarDayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-full h-full">
      <rect x="3" y="4" width="18" height="18" rx="3" strokeLinecap="round" strokeLinejoin="round" />
      <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
      <circle cx="12" cy="16" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  )
}

function CalendarWeekIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-full h-full">
      <rect x="3" y="4" width="18" height="18" rx="3" strokeLinecap="round" strokeLinejoin="round" />
      <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 15h2M11 15h2M15 15h2" />
    </svg>
  )
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-full h-full">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
    </svg>
  )
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-full h-full">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
      <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
