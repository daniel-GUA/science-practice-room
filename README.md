# Science practice room

A revision site for GCSE separate sciences (OCR Gateway Science A, Higher tier): Biology, Chemistry and Physics.

Topic questions with instant feedback, flashcards with spaced review, quick quizzes, calculation practice with new numbers every time, a Physics equations drill, 12 original mock papers with printable PDFs, a practical activities guide, a mistakes notebook, a past-paper side-by-side page, class questions added by the teacher, and a progress page that students can send to their teacher.

All questions, mock papers, flashcards and guides are original practice material written in the OCR Gateway A style. They are not OCR questions. Real past papers are linked from the site, not copied.

## How it runs

- **Website:** static files served by GitHub Pages (`index.html` plus the JSON data, fonts and PDFs).
- **Data:** Supabase (project *auto-apply-hub*), tables starting `spr_`:
  - `spr_class_questions`: questions the teacher adds; everyone can read, only teachers can change.
  - `spr_reports`: progress students send; only teachers can read. Students write through the `spr_send_report` function.
  - `spr_teachers`: emails allowed to act as teacher. Edit it in the Supabase table editor.
  - Storage bucket `spr-images`: pictures for class questions.
- **AI marking:** the `spr-mark` Supabase edge function calls Google Gemini. The key is stored as the `GEMINI_API_KEY` secret in Supabase, never in this repository.
- **Teacher sign-in:** the "Teacher sign-in" link at the bottom of the site (Supabase email and password).

Students' own scores are saved in their browser (localStorage), so they should use the same device each time.

## Files

- `index.html`: the whole site
- `bank.json`, `mocks.json`, `cards.json`, `practicals.json`: questions and content
- `fonts/`: Lexend and Atkinson Hyperlegible (SIL Open Font License)
- `pdf/`: printable mock papers and mark schemes
- `supabase/`: the database setup and the marking function, for reference
