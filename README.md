# Science practice room

A revision site for GCSE separate sciences (OCR Gateway Science A, Higher tier): Biology, Chemistry and Physics.

Topic questions with instant feedback, flashcards with spaced review, quick quizzes, calculation practice with new numbers every time, a Physics equations drill, 12 original mock papers with printable PDFs, a practical activities guide, a mistakes notebook, a past-paper side-by-side page, class questions added by the teacher, and a progress page that students can send to their teacher.

All questions, mock papers, flashcards and guides are original practice material written in the OCR Gateway A style. They are not OCR questions. Real past papers are linked from the site, not copied.

## How it runs

- **Website:** static files served by GitHub Pages (`index.html` plus the JSON data, fonts and PDFs).
- **Data:** Supabase (project *sciencetests*, shared with the AQA and UTME rooms), tables starting `spr_`, set up by `supabase/migrations/002_ocr_codes_and_reports.sql`:
  - `spr_students`: one row per student, with a hash of their code, their saved work and a summary of their scores.
  - `spr_reports`: the weekly reports students send. Students write only through functions that check their code; only teachers can read.
  - `spr_class_questions`: questions the teacher adds; everyone can read, only teachers can change. Pictures are in the bucket `spr-images`.
  - Teachers are the emails in `aqa_teachers`.
  - `001_spr_science_practice_room.sql` describes the earlier database (project *auto-apply-hub*), which the site no longer uses for data.
- **Class plan:** `plan.js` holds the class dates, topics and past papers. Edit it to change the schedule.
- **AI marking:** the site tries the `spr-mark` function in the earlier project, then `aqa-mark` in *sciencetests*. Both call Google Gemini. The key is stored as the `GEMINI_API_KEY` secret in Supabase, never in this repository.
- **Teacher sign-in:** the "Teacher sign-in" link at the bottom of the site (Supabase email and password).

Scores are saved in the browser, and in the student's account when they sign in with a code, so they can change device.

## Files

- `index.html`: the whole site
- `bank.json`, `mocks.json`, `cards.json`, `practicals.json`: questions and content
- `fonts/`: Lexend and Atkinson Hyperlegible (SIL Open Font License)
- `pdf/`: printable mock papers and mark schemes
- `supabase/`: the database setup and the marking function, for reference
