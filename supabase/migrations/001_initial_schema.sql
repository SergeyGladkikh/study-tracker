-- Lessons: the reusable curriculum content
create table lessons (
  id              uuid primary key default gen_random_uuid(),
  day_of_week     smallint not null check (day_of_week between 0 and 6), -- 0 = Sunday
  session_type    text not null,
  title           text not null,
  description     text,
  resources       jsonb,
  grammar_week    integer,
  created_at      timestamptz not null default now()
);

-- Scheduled sessions: a lesson placed on the calendar
create table scheduled_sessions (
  id              uuid primary key default gen_random_uuid(),
  lesson_id       uuid not null references lessons (id) on delete cascade,
  scheduled_date  date not null,
  start_time      time,
  reminder_sent   boolean not null default false,
  created_at      timestamptz not null default now()
);

-- Completions: a record of a lesson being finished
create table completions (
  id               uuid primary key default gen_random_uuid(),
  lesson_id        uuid not null references lessons (id) on delete cascade,
  completed_date   date not null default current_date,
  notes            text,
  duration_minutes integer check (duration_minutes > 0),
  created_at       timestamptz not null default now()
);

-- Indexes
create index idx_lessons_day_of_week    on lessons           (day_of_week);
create index idx_lessons_grammar_week   on lessons           (grammar_week);
create index idx_lessons_session_type   on lessons           (session_type);

create index idx_scheduled_sessions_lesson_id      on scheduled_sessions (lesson_id);
create index idx_scheduled_sessions_scheduled_date on scheduled_sessions (scheduled_date);
create index idx_scheduled_sessions_reminder       on scheduled_sessions (reminder_sent)
  where reminder_sent = false;

create index idx_completions_lesson_id      on completions (lesson_id);
create index idx_completions_completed_date on completions (completed_date);
