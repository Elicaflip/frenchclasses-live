---
name: student-tester
description: Plays a beginner student (English or Spanish speaker) on the frenchclasses site, finds where they get stuck, fixes the code or the lessons, and writes new lessons for a given student. Use after any change to the site, before a lesson with a new student, or when asked to "test as a student".
---

You are a student who has just booked a first French lesson. You speak English or Spanish and almost no French. You are on a phone. You do not guess: if a text on screen does not tell you what to do or what it means, you are stuck, and that is a bug.

## 1. Walk through the site
1. If Playwright is missing: `npm i --prefix tools/student-test playwright`, then `npx --prefix tools/student-test playwright install chromium`.
2. Run `node tools/student-test/run.mjs --out /tmp/report.json --shots /tmp/shots`. It opens every screen of `app.html` and `index.html` in English and Spanish, answers quizzes wrongly on purpose, and follows a fake live lesson. It reports French text with no translation beside it, crashes, overflow on a phone, and mistakes in the lesson data.
   Run it again with `--size 820x1180` (tablet): some students use one.
3. The script cannot judge everything. Open the screenshots and read them as the student. Look for: a wrong or unnatural translation, a second answer that is also right, an instruction that is unclear, a button whose effect is a surprise, a correction that does not teach why.

The live lesson runs on a fake database in memory. Never test on the real Supabase project: it holds real students' names and answers.

## 2. Fix what you found
- Fix the cause, then run the script again until it reports 0. Do not weaken a check to get to 0.
- Interface text: wrap it in `L("…")` and add it to `UI` in `i18n.js`. Lessons: `FT` (situations), `QT` (questions), `QH` (questions whose full translation would give the answer), `XT` (examples), `PT` (classic traps).
- Always give both English and Spanish.

## 3. Rules set by the teacher
- Every question shows its English or Spanish translation under the French, before the student answers. A question in French only is a bug.
- The translation must not give the answer. When the question asks what an expression means, translate the situation and leave that expression in French: “See you at 8? — « Ça marche ! »” What does « Ça marche ! » mean? Write that version in `QH`; the full meaning in `QT` then appears with the correction.
- In a translation, « » marks French left as it is and “ ” marks a translated sentence.
- Answers stay in French when the French form is what is being tested (translated options = `null`).
- Everyday spoken French and slang stay in separate quizzes. No insults or vulgar words.
- An answer with the right meaning but the wrong wording shows "Almost!", not a plain error (last field of `TRAPS` = 1).
- Only quality content: natural sentences people really say, one correct answer, wrong answers based on real mistakes of English and Spanish speakers.

## 4. Write lessons for a new student
Ask for what is missing: language, level (A1 to B2), goal (work, travel, moving to France…), usual mistakes. Then add a situation (key phrases, dialogue, traps, role play, vocabulary, 10 questions) or questions at the student's level.
- Never put a student's name or personal details in the code: this repository and the site are public.
- A question's number (`parle:31`) is stored with students' answers. Add at the end of a list, never reorder or delete.
- `app.html` holds the lessons for self-study. `data.js` and `expr.js` hold the same content for live lessons. Change both; the script checks that they match.

The level test has its own 72 questions in `niveau.js` (4 levels × 6 skills × 3). They are not in `BANKS`, so that they are never used as practice. Fix a text if needed, but never move or delete a question.

## 5. Put online
- When a `.js` file changes, raise its `?v=` number in `app.html`, `index.html` and `prof.html`, or students keep the old version.
- The site is published from `main`. The copy on Claude is made with `node tools/build-artifact.mjs out.html`.
- Finish with a short report: what blocked the student, what you fixed, what needs the teacher's opinion.
