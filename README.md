# OST Practice: prototype

A throwaway prototype of an Ohio State Test practice site. Students type their name, pick Algebra I or Geometry, and take a short sample test built from real released Ohio questions. The test screen copies the real test's layout and question formats.

**Live site:** https://yaswanthreddy-umbc.github.io/ost-practice/

**Status:** prototype with 12 sample questions. It is not the full site, which has a separate design.

## What's in it

- **Algebra I (7 questions) and Geometry (5 questions).**
- **Question types:** multiple choice, multi-select, drop-down, equation with on-screen keypad, table, drag-and-drop proof, and graphing (Add Point / Connect Line / Add Arrow / Delete).
- **Tools:** Back/Next, question jump menu, Mark for Review, end-of-test review screen, Desmos calculator, reference sheet panel, strikethrough (button or right-click), and zoom.
- **Start screen:** first name, last name, class period (the list is in `js/config.js`), and subject.
- **Saving:** answers save in the browser as students work, and again when the tab closes. Reopening the page shows a "Continue as …" button for any test in progress on that computer.
- **Calculator:** Desmos in a panel you can drag by its title bar. The − and + buttons step through five sizes, and you can also drag the corner.
- **Results:** shown at the end with a score, by-question and by-standard tables, and each question's correct answer. Each submitted test is also sent to the teacher's Google Sheet as one row. Setup is in `google-sheet/SETUP-GOOGLE-SHEET.md`. If the internet is down, the result waits on that computer and is sent later.

## Known limits (by design, for a prototype)

- **Answer keys are visible** to anyone who opens the page source. Fine for practice; the full design moves scoring to a server.
- **The Google Sheet link** sits in the page, so someone determined could add fake rows. They can't read the sheet.
- **Resuming works on the same computer only.**
- **Answer keys need checking:** most were worked out while rebuilding the questions (`keySource: "solved"` in `js/questions.js`). Only two came from Ohio's scoring guidelines.
- **Calculator:** uses Desmos's public demo key. Put your own key in `js/config.js`.
- **Reference sheet:** add Ohio's high school reference sheet as `img/reference-sheet.png`.
- **Missing types:** match tables and hot spots aren't built yet. None of the sample questions used them.

## Run it locally

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765.

## Files

- `index.html`: the page.
- `css/style.css`: the look.
- `js/questions.js`: the sample questions and answer keys.
- `js/scoring.js`: the scoring rules.
- `js/app.js`: the test screen, question widgets, tools and results.
- `js/config.js`: the Desmos key, the Google Sheet URL, and the class period list.
- `google-sheet/`: the script for the results sheet, and its setup steps.
- `img/`: figures cropped from the released-item PDFs.
