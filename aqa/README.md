# AQA science practice room

A revision site for AQA GCSE Biology (8461), Chemistry (8462) and Physics (8463), triple science, Higher tier. It lives in the `aqa/` folder, so the OCR site at the top of this repository stays as it is.

Topic questions with instant feedback (25 topics, 297 questions), flashcards with spaced review, calculation practice, the Physics equations drill, guides to all 28 AQA required practicals, six original 100-mark mock papers (Biology, Chemistry and Physics, Papers 1 and 2) with a timer, printable PDFs and mark schemes, a mistakes notebook, a past-paper page with score logging, class questions added by the teacher, and a progress page that students can send to their teacher.

All questions, flashcards and guides are original practice material written in the AQA style. They are not AQA questions. Real past papers are linked from AQA's website, not copied.

## How it runs

- **Website:** static files served by GitHub Pages from `aqa/` (`index.html` plus the JSON data). Fonts come from the shared `fonts/` folder at the top of the repository.
- **Data:** Supabase project *sciencetests*, tables starting `aqa_`:
  - `aqa_class_questions`: questions the teacher adds; everyone can read, only teachers can change.
  - `aqa_reports`: progress students send; only teachers can read. Students write through the `aqa_send_report` function.
  - `aqa_teachers`: emails allowed to act as teacher. Edit it in the Supabase table editor.
  - Storage bucket `aqa-images`: pictures for class questions.
- **AI marking:** the `aqa-mark` Supabase edge function calls Google Gemini. The key is stored as the `GEMINI_API_KEY` secret in Supabase, never in this repository.
- **Teacher sign-in:** the "Teacher sign-in" link at the bottom of the site (Supabase email and password).

Students' own scores are saved in their browser (localStorage, under `aqa-` keys so they don't mix with the OCR site), so they should use the same device each time.

## Files

- `index.html`: the whole site
- `bank.json`, `cards.json`, `practicals.json`, `mocks.json`: questions and content
- `pdf/`: printable mock papers and the mark-scheme booklet
- `supabase/`: the database setup and the marking function, for reference
