# ⌨️ Typing Speed Test — Practice Platform

A clean, responsive typing practice platform built with vanilla HTML, CSS, and JavaScript. It combines classic timed tests with analytics, a daily challenge, achievements, a local leaderboard, custom practice, and a keyboard-error heatmap — all computed from your real saved data.

## Features

### Core typing test (preserved)
- Four durations: **15, 30, 60, 120 seconds**
- Three difficulties: **Easy, Medium, Hard**
- 12 duration/difficulty combinations, each with its own passage
- Real-time WPM (correct characters only), accuracy, and error counts
- Per-character highlighting: correct (green), incorrect (red underline), current character (caret)
- Live timer, progress bar, and remaining time
- Result screen with WPM/accuracy/errors, best WPM, contextual message, newly earned badges, and **Restart / Try Again / Back to Home**

### New advanced features
1. **Performance Analytics** (`analytics.html`) — average/best WPM, average accuracy, total tests, an SVG line chart of WPM and accuracy over time, and a recent-tests table. All derived from saved history; friendly empty state when there is no data.
2. **Daily Typing Challenge** (`challenge.html`) — one deterministic passage per day (based on the current date), 60s/Medium by default. Tracks completion, today's best WPM/accuracy, and a consecutive-day streak. Completing twice in one day does **not** increase the streak.
3. **Achievements & Badges** (`achievements.html`) — 7 badges (First Test, Speed Beginner 30 WPM, Speed Master 50 WPM, Accuracy Expert 95%, Perfect Typist 100%, Consistent Learner 10 tests, Daily Champion 7 daily challenges). Locked/unlocked states, evaluated from actual results and persisted.
4. **Leaderboard** (`leaderboard.html`) — **local-only** leaderboard stored in your browser. You set a username and manually log runs (or runs are recorded automatically from completed tests). Clearly labelled as local; a shared/multi-user leaderboard requires a backend and accounts, which this static app does not include. No fake users.
5. **Custom Typing Practice** (`custom.html`) — paste/type your own passage, pick a duration (15/30/60/120), validate empty input, then run it with the same live highlighting and scoring. The passage is kept in `sessionStorage` for the session.
6. **Keyboard Accuracy Heatmap** (`heatmap.html`) — a QWERTY layout where each key shows how many times it was mistyped, with heat intensity. Updates from actual mistakes; empty state when there is insufficient data.

### Design & quality
- Modern, premium dashboard design using CSS custom properties; **Light and Dark mode** with saved preference (`theme`).
- Responsive for desktop/tablet/mobile with no horizontal page scrolling (tables/keyboard scroll internally).
- Accessible focus states, ARIA labels, live regions, and keyboard navigation.
- Smooth transitions and subtle hover effects, consistent cards/buttons/typography/spacing.
- Robust handling of missing or corrupted Local Storage data.

## Local Storage Keys

| Key | Purpose |
|-----|---------|
| `typingHistory` | Array of last 10 test results: `{date, duration, difficulty, wpm, accuracy, errors}` |
| `typingBest` | Best WPM number |
| `theme` | `"light"` or `"dark"` |
| `typingAchievements` | Array of unlocked achievement ids |
| `typingDaily` | Object keyed by `YYYY-MM-DD` with `{date, completed, wpm, accuracy}` |
| `typingStreak` | `{lastDate, streak}` |
| `typingMistakes` | Object mapping key → mistake count |
| `typingLeaderboard` | Array of local runs `{username, wpm, accuracy, date}` |
| `typingUsername` | Current local leaderboard username |

Existing `typingHistory`, `typingBest`, and `theme` data is preserved and read on load. Custom daily/challenge data uses separate keys and does not modify your existing test history format (custom runs are appended to `typingHistory` like any other test).

## Technologies

- HTML5, CSS3 (custom properties), vanilla JavaScript (no frameworks/libraries)
- Browser Local Storage
- Charts are hand-built inline SVG (no chart library needed — fewer dependencies, works offline/`file://`)

## How to Run

1. Open the project folder in VS Code.
2. Open `index.html` in your browser, or use the Live Server extension.
3. Use the navigation bar to move between Home, Analytics, Daily Challenge, Achievements, Leaderboard, Custom Practice, and Heatmap.
4. For the classic test, choose a duration/difficulty and click **Start Test**.

> Note: Local Storage behaves best when served over `http(s)` or `file://` consistently. If you open files via `file://`, browsers may scope storage per-file; using a local server (e.g., Live Server) is recommended for all features.

## Project Structure

```
index.html            - Home (test launcher + toolbox hub)
test.html             - Timed test engine (standard / daily challenge / custom)
analytics.html        - Analytics dashboard (metrics, SVG chart, table)
challenge.html        - Daily challenge + streak
achievements.html     - Badges (locked/unlocked)
leaderboard.html      - Local-only leaderboard + username
custom.html           - Custom passage setup
heatmap.html          - Keyboard error heatmap
style.css             - Shared design system + all component styles
script.js             - Theme, nav, test engine, and all feature logic
README.md
```

## Notes

- Invalid/missing duration/difficulty falls back to 30s / Easy.
- `test.html?challenge=1&duration=60&difficulty=medium` runs the daily passage and records daily/streak progress on completion.
- `test.html?custom=1&duration=N` runs a passage stored in `sessionStorage` under `typingCustomPassage` (set by `custom.html`).
- No external libraries or web fonts are required.

## Future Improvements

- Optional backend/account system for a true shared leaderboard.
- More daily passages and custom passage presets.
- Per-session WPM/accuracy graphs and exportable reports.

## Author

Created as a web development project to practise HTML, CSS, and JavaScript.