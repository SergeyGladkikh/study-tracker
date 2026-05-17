alter table scheduled_sessions
  add column if not exists is_ongoing boolean not null default false;
