-- Allow completions to exist without a completed_date so notes can be
-- persisted during an ongoing session before the lesson is marked done.
alter table completions
  alter column completed_date drop not null,
  alter column completed_date drop default;
