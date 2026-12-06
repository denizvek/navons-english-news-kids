# Navon's English News: Kids Edition

An interactive, phone-friendly version of the Hanukkah edition (Issue 1) of
[Navon's English News](https://harel-k.github.io/Navons-English-News/), the student newspaper of Yitzhak Navon School.
The original site is not changed; this is a separate static site.

## Open it
Double-click `index.html`, or serve the folder:

```
python -m http.server 8765
```

then open http://localhost:8765.

## What's inside
- **Stories** as real text (not scans), with photos, big readable type and a text-size button.
- **Tap any word** to see it in Hebrew, hear it, and save it to *My Words*.
- **Read to me**: the browser reads the story aloud, paragraph by paragraph.
- **The Word Desk** flip cards and a short "Did you get it?" quiz after each story.
- **Games inside the stories**: light the hanukkiah, spin the dreidel, "Can money buy it?",
  a penalty shoot-out with words, vote on the gorilla debate, the word search, and the Hanukkah questionnaire (with a sufganiyah flavor maker).
- **Word Quiz** (trivia) on all Word Desk words: Easy / Medium / Hard, with listening, fill-the-gap and spelling questions, streaks and a "Practice my mistakes" mode.
- **Stars and badges**, saved only in the browser on this device (localStorage).

## Adding a new issue
In `js/issue.js`, `window.ISSUES` is a list of issues, newest first. Each issue has `from` / `to` dates: the front page shows the issue whose period contains today (otherwise the newest). `holiday` drives the "Tonight is night N" strip, and `lead` picks the lead story of the front page. Old issues stay reachable with `?issue=<id>`.

## Files
- `js/issue.js`: the newspaper content (articles, Word Desk lists, quizzes, questionnaire).
- `js/glossary.js`: English to Hebrew glossary from the original newspaper.
- `js/app.js`: router, article view, word lookup, read-aloud, stars.
- `js/widgets.js`: the games and activities inside the stories.
- `js/trivia.js`: the Word Quiz.
- `img/`: photos from Wikimedia Commons (free licenses; credits are in the site footer and under each photo).

Words that are not in the glossary are looked up online (MyMemory and dictionaryapi.dev), like on the original site.
