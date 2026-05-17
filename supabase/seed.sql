-- =============================================================
-- LESSONS
-- Seeds all recurring lesson templates drawn from the
-- german_output_plan_detailed study plan.
-- day_of_week: 0=Sun 1=Mon 2=Tue 3=Wed 4=Thu 5=Fri 6=Sat
-- =============================================================

insert into lessons (id, day_of_week, session_type, title, description, resources, grammar_week) values

-- ── Monday: Grammar (12-week rotation) ───────────────────────

('11000000-0000-0000-0000-000000000001', 1, 'grammar',
 'Konjunktiv II — hypotheticals and politeness',
 'Activate Konjunktiv II for suggestions, wishes, and polite requests. Focus on würde + infinitive and strong forms: wäre, hätte, könnte, müsste, sollte, dürfte.',
 '{"exercises_url": "https://www.schubert-verlag.de", "reference_url": "https://www.dw.com/en/learn-german/s-2469",
   "structure": ["0–5 min: read grammar explanation (one source only)", "5–15 min: 10 exercises on Schubert-Verlag", "15–25 min: write 5 sentences about your own life", "25–30 min: paste into Claude for corrections"],
   "sentence_prompts": ["Wenn ich mehr Zeit hätte...", "Könnten Sie mir bitte sagen...", "Ich würde gerne... (hypothetical about work)"]
  }',
 1),

('11000000-0000-0000-0000-000000000002', 1, 'grammar',
 'Konnektoren — linking your ideas',
 'Bridge the B1→B2 gap by connecting sentences fluently. Adversative: allerdings, hingegen, dennoch, trotzdem. Causal: deshalb, daher, deswegen. Concessive: obwohl, zwar...aber.',
 '{"exercises_url": "https://www.schubert-verlag.de",
   "connectors": {
     "adversative": ["allerdings", "hingegen", "dennoch", "trotzdem"],
     "causal":      ["deshalb", "daher", "deswegen", "aus diesem Grund"],
     "concessive":  ["obwohl", "obgleich", "zwar...aber"]
   },
   "task": "Take 5 sentences you would normally say in English and connect them using these words in German. Each of your 5 sentences must use a different connector."
  }',
 2),

('11000000-0000-0000-0000-000000000003', 1, 'grammar',
 'Relativsätze — relative clauses',
 'Describe people and things precisely using relative clauses. Nominative and Accusative first, then Dative.',
 '{"exercises_url": "https://www.schubert-verlag.de",
   "cases": {
     "nominative": "der / die / das / die",
     "accusative": "den / die / das / die",
     "dative":     "dem / der / dem / denen"
   },
   "task": "Find 10 sentences in a DW article, identify every relative clause, notice the case. Then describe 5 people or things in your life using a relative clause each time."
  }',
 3),

('11000000-0000-0000-0000-000000000004', 1, 'grammar',
 'Perfekt vs. Präteritum',
 'Spoken German uses Perfekt almost exclusively, but war, hatte, and all modal verbs always use Präteritum even in speech.',
 '{"exercises_url": "https://www.schubert-verlag.de",
   "always_prateritum_in_speech": ["war", "hatte", "konnte", "musste", "wollte", "durfte", "sollte"],
   "perfekt_with_sein": ["motion verbs (gehen, fahren, fliegen)", "state-change verbs (aufwachen, einschlafen)"],
   "task": "Write about what you did last weekend using the correct tense throughout."
  }',
 4),

('11000000-0000-0000-0000-000000000005', 1, 'grammar',
 'Passiv — passive voice',
 'Produce passive voice used in formal and professional contexts. Werden + Partizip II (present), war + Partizip II (Zustandspassiv), muss gemacht werden (modal passiv).',
 '{"exercises_url": "https://www.schubert-verlag.de",
   "forms": ["werden + Partizip II (present)", "war + Partizip II (Zustandspassiv)", "muss gemacht werden (modal)"],
   "task": "Rewrite 5 active sentences from your week in passive. Then flip them back — notice when passive sounds more natural."
  }',
 5),

('11000000-0000-0000-0000-000000000006', 1, 'grammar',
 'Genitiv — possession and formal register',
 'Recognize and produce Genitiv. Focus on Genitiv prepositions: wegen, trotz, während, statt, innerhalb.',
 '{"exercises_url": "https://www.schubert-verlag.de",
   "prepositions": ["wegen", "trotz", "während", "statt", "innerhalb"],
   "endings": "des / der / des / der",
   "spoken_alternative": "von + Dativ (acceptable in speech)",
   "task": "Write 5 sentences using Genitiv prepositions drawn from your own life."
  }',
 6),

('11000000-0000-0000-0000-000000000007', 1, 'grammar',
 'Indirekte Rede — reported speech',
 'Report what others said. Dass-clauses with verb-final word order for speech; Konjunktiv I for written/formal contexts.',
 '{"exercises_url": "https://www.schubert-verlag.de",
   "spoken_form": "Er hat gesagt, dass... (dass-clause, verb at end)",
   "konjunktiv_I_forms": ["sei", "habe", "werde", "könne"],
   "task": "Report 5 real things someone told you this week (colleague, doctor, family member)."
  }',
 7),

('11000000-0000-0000-0000-000000000008', 1, 'grammar',
 'Modalverben in the past',
 'High-frequency simple past of all 6 modals: musste, konnte, wollte, sollte, durfte, mochte. Double-infinitive in Perfekt for recognition only.',
 '{"exercises_url": "https://www.schubert-verlag.de",
   "simple_past": ["musste", "konnte", "wollte", "sollte", "durfte", "mochte"],
   "perfekt_for_recognition": "ich habe gehen müssen (rare in speech)",
   "task": "Write about obligations and abilities you had in the past month."
  }',
 8),

('11000000-0000-0000-0000-000000000009', 1, 'grammar',
 'Adjektivdeklination — adjective endings',
 'Predictable three-table system: after definite article, after indefinite article (ein- words — hardest/most common), and without article.',
 '{"exercises_url": "https://www.schubert-verlag.de",
   "tables": ["after definite article", "after indefinite article (ein- words)", "without article"],
   "focus": "ein- words — most frequent and hardest",
   "task": "Describe 5 objects or places in Munich using an adjective before the noun each time."
  }',
 9),

('11000000-0000-0000-0000-000000000010', 1, 'grammar',
 'Zweiteilige Konnektoren — paired conjunctions',
 'Five paired conjunctions that make speech sound polished and structured immediately.',
 '{"exercises_url": "https://www.schubert-verlag.de",
   "pairs": [
     "einerseits ... andererseits",
     "zwar ... aber",
     "sowohl ... als auch",
     "weder ... noch",
     "nicht nur ... sondern auch"
   ],
   "task": "Describe trade-offs or comparisons from your real life using each pair once."
  }',
 10),

('11000000-0000-0000-0000-000000000011', 1, 'grammar',
 'Infinitivkonstruktionen — um zu, ohne zu, anstatt zu',
 'Three high-frequency infinitive constructions that sound immediately natural. Require same subject as main clause.',
 '{"exercises_url": "https://www.schubert-verlag.de",
   "constructions": [
     "um ... zu (purpose)",
     "ohne ... zu (without doing)",
     "anstatt ... zu (instead of doing)"
   ],
   "example": "Ich bin nach München gegangen, um zu arbeiten.",
   "task": "Write about your daily routine and decisions using all three constructions."
  }',
 11),

('11000000-0000-0000-0000-000000000012', 1, 'grammar',
 'Revision week — personal weak spots',
 'Look back at Thursday corrections from the past 11 weeks. Identify the most frequent error type. Spend the session on that topic: 15 exercises + 5 sentences.',
 '{"instructions": "Paste 3–4 corrected texts into Claude and ask: which error type appeared most often?",
   "exercises_url": "https://www.schubert-verlag.de",
   "note": "After week 12 the cycle resets — weeks 1–11 feel much easier second time."
  }',
 12),

-- ── Tuesday: Speaking (alternating Week A / Week B) ──────────

('22000000-0000-0000-0000-000000000001', 2, 'speaking',
 'Week A — Shadowing + Monologue',
 'Shadow an Easy German or DW clip at 0.85× speed for 10 min (copy rhythm and intonation, not translate). Then record a 4-minute monologue on a practical topic and listen back for vocabulary gaps.',
 '{"resources": ["https://www.youtube.com/@EasyGerman", "https://www.dw.com/en/learn-german/s-2469"],
   "structure": ["0–10 min: shadow clip at 0.85× speed, out loud", "10–30 min: 4-min recorded monologue, listen back, note 2–3 missing words, add to Anki"],
   "topic_bank": [
     "Describe your weekend / yesterday''s commute / last doctor visit",
     "Explain your job to someone who doesn''t know what software is",
     "Describe a film you watched recently",
     "Give your opinion on something in the news",
     "Explain a decision you made recently and why"
   ],
   "rule": "Never stop mid-sentence to look something up — talk around it."
  }',
 1),

('22000000-0000-0000-0000-000000000002', 2, 'speaking',
 'Week B — Describe + Expand',
 'Pick a photo from your phone. Describe it in German for 5 min, then expand: what happened before, how you felt, what you''d do differently. Rework one clunky sentence 3 ways and say each version aloud 3 times.',
 '{"structure": [
     "Find a recent photo (last weekend, a meal, a place in Munich)",
     "5 min: describe it in German in detail",
     "Expand: what happened before, how you felt, what you''d do differently",
     "Take one clunky sentence and rework it 3 different ways",
     "Say each version aloud 3 times"
   ]
  }',
 2),

-- ── Thursday: Writing (4-week rotation) ─────────────────────

('44000000-0000-0000-0000-000000000001', 4, 'writing',
 'Week 1 — Diary / reflection',
 'Write 150–200 words about something that happened this week. Focus: Perfekt vs. Präteritum. Paste into Claude asking for corrections that flag Perfekt/Präteritum errors specifically.',
 '{"target_words": "150–200",
   "focus": "Perfekt vs. Präteritum",
   "claude_prompt": "Correct my German, explain each correction in one sentence, and flag any errors that suggest a systematic gap rather than a one-off mistake."
  }',
 1),

('44000000-0000-0000-0000-000000000002', 4, 'writing',
 'Week 2 — Opinion piece',
 'Pick a position and write 150–200 words with 3 supporting points. Focus: connectors (deshalb, trotzdem, allerdings, hingegen) and subordinate clauses.',
 '{"target_words": "150–200",
   "focus": "Konnektoren and subordinate clauses",
   "example_topics": ["München ist zu teuer", "Homeoffice ist besser als Büro", "Kinder brauchen mehr Freizeit"],
   "key_connectors": ["deshalb", "trotzdem", "allerdings", "hingegen"]
  }',
 2),

('44000000-0000-0000-0000-000000000003', 4, 'writing',
 'Week 3 — Real-life letter or email',
 'Write an actual email you need (or recently needed) to send: Behörden, school, doctor, landlord, bank. Ask Claude to correct tone and formality level too.',
 '{"focus": "formal register and tone",
   "example_scenarios": ["Behörde letter", "school communication", "doctor appointment", "landlord email", "bank inquiry"],
   "claude_prompt": "Correct my German, explain each correction in one sentence, and check whether the tone and formality level are appropriate for this type of letter."
  }',
 3),

('44000000-0000-0000-0000-000000000004', 4, 'writing',
 'Week 4 — Retell something',
 'Summarize a film, news story, or conversation you had this week in German. Trains narrative structure and reported speech (er hat gesagt, dass...) — a key B2 skill.',
 '{"focus": "narrative structure and reported speech",
   "key_structure": "er hat gesagt, dass...",
   "source_ideas": ["film summary", "news story", "conversation retelling"],
   "claude_prompt": "Correct my German and flag any issues with narrative structure or reported speech."
  }',
 4),

-- ── Friday: Listening maintenance (fixed) ───────────────────

('55000000-0000-0000-0000-000000000001', 5, 'listening',
 'Listening maintenance — Tagesschau / DW',
 '15 minutes of Tagesschau or a DW news audio while doing something else (breakfast, commute). Not active study — just keeping the ear warm. Comprehension is already strong.',
 '{"resources": ["https://www.tagesschau.de", "https://www.dw.com/en/learn-german/s-2469"],
   "style": "passive — while doing something else",
   "note": "No guilt if you miss a Friday — this is maintenance, not output."
  }',
 null),

-- ── Saturday: Long session (3-week rotation) ─────────────────

('66000000-0000-0000-0000-000000000001', 6, 'long_session',
 'Week A — Film + commentary',
 'Watch a German-language film or episode with German subtitles only (50 min). Speak a 5–8 min recorded summary (15 min). Write 5 phrase cards for Anki (10 min).',
 '{"resources": ["https://www.ardmediathek.de", "Netflix (set to German audio + subtitles only)"],
   "structure": [
     "0–50 min: watch with German subtitles only — never English",
     "50–65 min: record a 5–8 min spoken summary out loud",
     "65–75 min: write 5 phrase cards for Anki (whole phrases, not single words)"
   ]
  }',
 1),

('66000000-0000-0000-0000-000000000002', 6, 'long_session',
 'Week B — Conversation simulation',
 'Vocab prep for a realistic scenario (15 min), then full German role-play with Claude staying in German and correcting after each exchange (45 min). Review avoided phrases (15 min).',
 '{"structure": [
     "0–15 min: look up 8–10 words for the chosen scenario",
     "15–60 min: Claude role-play — full German, corrections after each exchange",
     "60–75 min: review phrases you avoided, add 3–5 to Anki, say aloud 5 times"
   ],
   "example_scenarios": ["Arztgespräch", "Elterngespräch", "Mietvertrag verlängern", "Behörde visit", "neighbour conversation"]
  }',
 2),

('66000000-0000-0000-0000-000000000003', 6, 'long_session',
 'Week C — Read + reproduce',
 'Read a full Spiegel/Zeit/Süddeutsche article and highlight 8–10 phrases (25 min). Write a 250-word response using at least 4 highlighted phrases (30 min). Record a 3-min spoken summary (20 min).',
 '{"resources": ["https://www.spiegel.de", "https://www.zeit.de", "https://www.sueddeutsche.de"],
   "structure": [
     "0–25 min: read full article, highlight 8–10 good phrases",
     "25–55 min: write 250-word response using at least 4 highlighted phrases",
     "55–75 min: record 3-min spoken summary — listen back"
   ]
  }',
 3),

-- ── Sunday: Review + Anki (fixed) ────────────────────────────

('00000000-0000-0000-0000-000000000001', 0, 'review',
 'Review + Anki',
 'Anki reviews only — no new cards today (15 min). Weekly self-check: re-read Thursday writing, listen to Tuesday or Saturday recording for 2 min, write 3 German summary sentences (15 min).',
 '{"anki_rule": "Never add new cards on Sunday — review only",
   "card_types": [
     "single words looked up during the week",
     "phrase cards from Saturday films or articles",
     "grammar sentence cards from Monday (one example sentence per topic)"
   ],
   "self_check": [
     "Re-read Thursday writing — find one thing you would write differently",
     "Listen to Tuesday or Saturday recording for 2 min — note one habit to improve",
     "Write 3 sentences in German summarizing your week (keep in a running notebook)"
   ],
   "note": "After 3 months you will have a visible record of progress."
  }',
 null);


-- =============================================================
-- SCHEDULED SESSIONS
-- Four weeks of upcoming sessions starting 2026-05-17.
-- Week 1 uses grammar_week 1, speaking week A, writing week 1,
-- Saturday week A; patterns rotate from there.
-- =============================================================

insert into scheduled_sessions (id, lesson_id, scheduled_date, start_time, reminder_sent) values

-- Week 1 (2026-05-17 – 2026-05-23)
('a1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2026-05-17', '10:00:00', false), -- Sun: Review
('a1000000-0000-0000-0000-000000000002', '11000000-0000-0000-0000-000000000001', '2026-05-18', '08:00:00', false), -- Mon: Grammar wk 1
('a1000000-0000-0000-0000-000000000003', '22000000-0000-0000-0000-000000000001', '2026-05-19', '08:00:00', false), -- Tue: Speaking A
('a1000000-0000-0000-0000-000000000004', '44000000-0000-0000-0000-000000000001', '2026-05-21', '08:00:00', false), -- Thu: Writing wk 1
('a1000000-0000-0000-0000-000000000005', '55000000-0000-0000-0000-000000000001', '2026-05-22', null,       false), -- Fri: Listening
('a1000000-0000-0000-0000-000000000006', '66000000-0000-0000-0000-000000000001', '2026-05-23', '10:00:00', false), -- Sat: Long A

-- Week 2 (2026-05-24 – 2026-05-30)
('a2000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2026-05-24', '10:00:00', false), -- Sun: Review
('a2000000-0000-0000-0000-000000000002', '11000000-0000-0000-0000-000000000002', '2026-05-25', '08:00:00', false), -- Mon: Grammar wk 2
('a2000000-0000-0000-0000-000000000003', '22000000-0000-0000-0000-000000000002', '2026-05-26', '08:00:00', false), -- Tue: Speaking B
('a2000000-0000-0000-0000-000000000004', '44000000-0000-0000-0000-000000000002', '2026-05-28', '08:00:00', false), -- Thu: Writing wk 2
('a2000000-0000-0000-0000-000000000005', '55000000-0000-0000-0000-000000000001', '2026-05-29', null,       false), -- Fri: Listening
('a2000000-0000-0000-0000-000000000006', '66000000-0000-0000-0000-000000000002', '2026-05-30', '10:00:00', false), -- Sat: Long B

-- Week 3 (2026-05-31 – 2026-06-06)
('a3000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2026-05-31', '10:00:00', false), -- Sun: Review
('a3000000-0000-0000-0000-000000000002', '11000000-0000-0000-0000-000000000003', '2026-06-01', '08:00:00', false), -- Mon: Grammar wk 3
('a3000000-0000-0000-0000-000000000003', '22000000-0000-0000-0000-000000000001', '2026-06-02', '08:00:00', false), -- Tue: Speaking A
('a3000000-0000-0000-0000-000000000004', '44000000-0000-0000-0000-000000000003', '2026-06-04', '08:00:00', false), -- Thu: Writing wk 3
('a3000000-0000-0000-0000-000000000005', '55000000-0000-0000-0000-000000000001', '2026-06-05', null,       false), -- Fri: Listening
('a3000000-0000-0000-0000-000000000006', '66000000-0000-0000-0000-000000000003', '2026-06-06', '10:00:00', false), -- Sat: Long C

-- Week 4 (2026-06-07 – 2026-06-13)
('a4000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2026-06-07', '10:00:00', false), -- Sun: Review
('a4000000-0000-0000-0000-000000000002', '11000000-0000-0000-0000-000000000004', '2026-06-08', '08:00:00', false), -- Mon: Grammar wk 4
('a4000000-0000-0000-0000-000000000003', '22000000-0000-0000-0000-000000000002', '2026-06-09', '08:00:00', false), -- Tue: Speaking B
('a4000000-0000-0000-0000-000000000004', '44000000-0000-0000-0000-000000000004', '2026-06-11', '08:00:00', false), -- Thu: Writing wk 4
('a4000000-0000-0000-0000-000000000005', '55000000-0000-0000-0000-000000000001', '2026-06-12', null,       false), -- Fri: Listening
('a4000000-0000-0000-0000-000000000006', '66000000-0000-0000-0000-000000000001', '2026-06-13', '10:00:00', false); -- Sat: Long A (cycle repeats)


-- =============================================================
-- COMPLETIONS
-- A handful of sample past completions to demonstrate the
-- feature and populate the progress view.
-- =============================================================

insert into completions (id, lesson_id, completed_date, notes, duration_minutes) values

('b1000000-0000-0000-0000-000000000001',
 '11000000-0000-0000-0000-000000000001', -- Grammar wk 1: Konjunktiv II
 '2026-05-11',
 'Managed würde/wäre/hätte confidently. Kept confusing könnte vs. dürfte in the "permission" sense — added 3 example sentences to Anki.',
 32),

('b1000000-0000-0000-0000-000000000002',
 '22000000-0000-0000-0000-000000000001', -- Speaking A: Shadowing + Monologue
 '2026-05-12',
 'Shadowed Easy German #400. Monologue topic: last doctor visit. Gaps: Überweisung, Blutabnahme, Wartezeit. Added all three to Anki.',
 30),

('b1000000-0000-0000-0000-000000000003',
 '44000000-0000-0000-0000-000000000001', -- Writing wk 1: Diary
 '2026-05-14',
 'Wrote about the Sunday market. Claude flagged consistent Perfekt/Präteritum mix-up with "sein" verbs — kept using "ich habe gegangen" instead of "ich bin gegangen".',
 35),

('b1000000-0000-0000-0000-000000000004',
 '55000000-0000-0000-0000-000000000001', -- Friday listening
 '2026-05-15',
 'Tagesschau during breakfast. Understood ~90% without effort. Story about Bundesrat vote.',
 15),

('b1000000-0000-0000-0000-000000000005',
 '66000000-0000-0000-0000-000000000002', -- Saturday long: Conversation simulation
 '2026-05-09',
 'Arztgespräch scenario with Claude. Good fluency overall. Avoided "Überweisung" because I blanked — used "das Papier für den Spezialisten" instead. Week B again next rotation to consolidate.',
 70),

('b1000000-0000-0000-0000-000000000006',
 '00000000-0000-0000-0000-000000000001', -- Sunday review
 '2026-05-10',
 '87 Anki cards due, cleared all. Listened to Saturday recording — noticed I pause too long before modal verbs. Goal next week: keep modals flowing.',
 28);
