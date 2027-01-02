# KS2 SATs practice room

Full KS2 SATs papers (2016 to 2019 and 2022 to 2026; there were no tests in 2020 and 2021) typed out so they can be answered on screen: maths papers 1 to 3, reading, grammar and punctuation, and spelling.

- **Full test:** timer on, marks at the end. **Practice:** each question is marked straight away, with worked steps.
- **Maths steps** use the formal written methods in Mathematics Appendix 1 of the national curriculum (column addition and subtraction, short and long multiplication, short and long division).
- **Marking** (`mark.js`) follows the official mark schemes. Written answers and working go to the teacher at `#teacher`.
- **Reading texts:** the stories belong to their authors, so they are never stored here in readable form. `papers/*-r.lock.json` is encrypted, and the key is only given to a signed-in student or teacher (`ks2_story_key`, in `supabase/002_ks2_story_key.sql`). Only the Crown copyright text (Amelia Earhart) is readable. Never commit the key or the plain text.
- **Data:** Supabase tables `ks2_students` and `ks2_attempts` (`supabase/001_ks2_sats_room.sql`). Students sign in with a code made by the teacher.
- `papers/*.json`, `papers.js` and `img/` are made by a builder that is kept outside this repository.

Contains material developed by the Standards and Testing Agency for national curriculum assessments, licensed under the Open Government Licence v3.0.
