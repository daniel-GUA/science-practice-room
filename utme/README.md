# UTME and WAEC study room

Students sign in with a code, log their reading, leave a short reflection and practise by topic. Teachers open `#teacher`.

- `engine.js` builds each question from a template and a seed, so an id such as `M1:0:123` always gives the same question.
- `bank-maths.js`, `bank-physics.js`, `bank-chemistry.js` and `bank-theory.js` hold the templates, facts and worked steps. All questions are original, written in the UTME style. They are not copies of past papers.
- `topics.js` lists the 117 topics (M1 to M40, P1 to P42, C1 to C35).
- `supabase/001_utme_study_tracker.sql` creates the tables and functions. It needs `aqa_is_teacher()` from `aqa/supabase`.
- Only a hash of each student code is stored. Students reach their own data only through functions that check the code.
- Speech is turned into text by the browser. The site does not store audio.
- The past papers page only links to myschool.ng by subject and year. Do not copy its questions: its terms forbid that. The student types in their own score (kind `paper`, added in `supabase/002_past_papers.sql`).
- `notes.js` holds the notes, worked examples, videos and diagrams for each topic. It loads only when a notes page (`#notes/M14`) opens. `plan.js` holds the class dates and topics.
- The TestDriller page links to the TestDriller app. The app has no public link for a topic or a score, so the student types the score in. It is saved as kind `paper` with `detail.app` set to `testdriller`; `detail.td` holds the topic id when the test covered one topic, and that score counts towards the topic.
