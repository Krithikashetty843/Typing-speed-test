/* ============================================================
   Typing Speed Test — application logic (vanilla JS)
   Sections: data → storage/utilities → feature logic → theme →
             test engine → page inits → dispatch.
   Preserved: 15/30/60/120s, Easy/Medium/Hard, per-combo passages,
   real-time WPM, accuracy/errors, timer/progress, per-char
   highlighting, best WPM, recent history, themes, responsive.
   ============================================================ */

const passages = {
    15: {
        easy: "I love to learn new things. Practice makes us better every day.",
        medium: "Regular practice helps improve typing speed and accuracy. Stay focused and keep learning.",
        hard: "Consistent practice develops precision, confidence, and efficiency. Challenge yourself to improve."
    },

    30: {
        easy: "Typing is a useful skill for everyone. We use computers every day to study, work, and communicate. Practice slowly and try to type each word correctly. With regular practice, you can become faster and more confident.",
        medium: "Learning to type faster requires patience and regular practice. Good typing skills help students complete assignments and communicate efficiently. Focus on accuracy first, maintain a comfortable posture, and gradually improve your speed. Consistent effort will help you become a confident typist.",
        hard: "Developing exceptional typing proficiency requires discipline, concentration, and perseverance. Prioritise precision over unnecessary speed, maintain consistent rhythm, and minimise repetitive mistakes. Gradually challenge yourself with sophisticated vocabulary and complex sentence structures."
    },

    60: {
        easy: "Computers are useful tools in our daily lives. Students use them to learn, write assignments, and explore new ideas. Typing is an important skill that makes computer work easier. Start slowly and practise every day. Keep your fingers relaxed and try to look at the screen while typing. Take breaks when you feel tired. Do not worry about making mistakes because mistakes help us learn. Focus on accuracy and gradually increase your speed. Set small goals and celebrate your progress. With patience and regular practice, you can become a better typist.",
        medium: "Technology has become an important part of modern life. Students use computers to learn new skills, complete assignments, and explore different ideas. Typing efficiently saves time and improves productivity. The key to improving typing speed is regular practice. Begin slowly and focus on entering each word correctly. As your accuracy improves, your speed will increase naturally. Maintain a comfortable sitting position, keep your hands relaxed, and look at the screen instead of the keyboard. Set achievable goals, monitor your performance, and celebrate every improvement. Consistent effort can transform an ordinary typist into a confident and efficient computer user.",
        hard: "Effective communication increasingly depends on digital proficiency, particularly in academic and professional environments. Advanced typing requires coordination, concentration, and familiarity with diverse vocabulary. Although speed is valuable, accuracy remains essential because correcting mistakes consumes additional time. Establish a sustainable rhythm, maintain ergonomic posture, and avoid unnecessary tension. Gradually introduce challenging terminology, punctuation, and complex sentence structures. Monitor your performance objectively, identify recurring errors, and practise the combinations that cause difficulty. Continuous improvement depends on consistency rather than occasional bursts of effort."
    },

    120: {
        easy: "Learning a new skill takes time and patience. Typing is useful for students and professionals. It helps us write messages, complete assignments, and prepare documents. Start by sitting comfortably at your computer. Place your fingers on the keyboard and begin with simple words. Try to look at the screen instead of your hands. This will help you learn where the keys are located. Do not rush because accuracy is important. If you make a mistake, correct it and continue practising. Take short breaks to keep your hands comfortable. You can practise with different sentences every day. Record your typing speed and see how much you improve. Set small goals and work towards them. Remember that everyone learns at a different pace. Stay positive and enjoy the process. Regular practice will help you become faster and more confident.",
        medium: "Learning a new skill requires patience, practice, and a positive attitude. Typing is one of the most useful skills for students and professionals because it makes working with computers easier. A good typist can write assignments, prepare reports, send emails, and communicate ideas more quickly. However, speed should not be the only goal. Accuracy is equally important because correcting mistakes takes time. Begin by sitting comfortably and placing your fingers on the correct keys. Try to look at the screen while typing instead of looking down at your hands. Practise common words first, then move on to longer sentences and paragraphs. Over time, your fingers will learn where the keys are located. Taking regular breaks can help you stay comfortable and focused. Record your words per minute and accuracy after every test. Compare your results over several days rather than expecting immediate improvement. Consistent practice can build confidence and make everyday computer work faster and more enjoyable.",
        hard: "Mastering keyboard proficiency involves considerably more than memorising the arrangement of individual keys. It requires sustained concentration, precise finger coordination, and the ability to process complex information without interrupting the natural rhythm of typing. Professionals frequently encounter technical terminology, intricate punctuation, numerical expressions, and lengthy documentation that demand exceptional accuracy. Developing these capabilities requires deliberate practice and continuous evaluation. Begin by identifying frequently repeated mistakes and understanding the circumstances in which they occur. Gradually introduce unfamiliar vocabulary, sophisticated sentence structures, and challenging passages. Maintain an ergonomic posture to minimise unnecessary physical strain, particularly during extended sessions. Evaluate both speed and accuracy because impressive performance in one category cannot completely compensate for weaknesses in the other. Establish measurable objectives, monitor improvements consistently, and adjust your practice methods according to the results. Avoid sacrificing precision merely to achieve a higher words-per-minute score. Sustainable progress emerges through patience, analytical thinking, and disciplined repetition. Eventually, consistent training improves efficiency, strengthens confidence, and makes demanding digital communication significantly easier."
    }
};

/* ===== Keys & constants ===== */
const HISTORY_KEY = "typingHistory";
const BEST_KEY = "typingBest";
const THEME_KEY = "theme";
const MAX_HISTORY = 10;

const ACHIEVEMENTS_KEY = "typingAchievements";
const DAILY_KEY = "typingDaily";
const STREAK_KEY = "typingStreak";
const MISTAKES_KEY = "typingMistakes";
const LEADERBOARD_KEY = "typingLeaderboard";
const USERNAME_KEY = "typingUsername";

const CHALLENGE_POOL = [
    "Small daily wins add up. Type with intent, breathe, and enjoy the rhythm of the keyboard.",
    "A clear mind makes fast fingers possible. Focus on one word at a time and let accuracy lead.",
    "Consistency beats intensity. Return tomorrow, keep your posture, and celebrate small gains.",
    "The best typists are patient learners. Slow down when you must, then speed up with confidence.",
    "Every keystroke is practice. Stay curious, stay steady, and measure progress honestly."
];

const KEY_ROWS = [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "Backspace"],
    ["Tab", "q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"],
    ["Caps", "a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'", "Enter"],
    ["Shift", "z", "x", "c", "v", "b", "n", "m", ",", ".", "/", "Shift"],
    ["Ctrl", "Win", "Alt", "Space", "Alt", "Menu"]
];

const ACHIEVEMENTS = [
    { id: "first-test", name: "First Test", icon: "🌱", desc: "Complete your first typing test.", check: s => s.totalTests >= 1 },
    { id: "speed-beginner", name: "Speed Beginner", icon: "🚀", desc: "Reach 30 WPM.", check: s => s.bestWpm >= 30 },
    { id: "speed-master", name: "Speed Master", icon: "⚡", desc: "Reach 50 WPM.", check: s => s.bestWpm >= 50 },
    { id: "accuracy-expert", name: "Accuracy Expert", icon: "🎯", desc: "Achieve 95% accuracy.", check: s => s.averageAccuracy >= 95 && s.totalTests >= 1 },
    { id: "perfect-typist", name: "Perfect Typist", icon: "💯", desc: "Achieve 100% accuracy.", check: s => s.hasPerfectAccuracy },
    { id: "consistent-learner", name: "Consistent Learner", icon: "📅", desc: "Complete 10 tests.", check: s => s.totalTests >= 10 },
    { id: "daily-champion", name: "Daily Champion", icon: "👑", desc: "Complete 7 daily challenges.", check: s => s.dailyChallenges >= 7 }
];

/* ===== Mode resolution (supports standard / challenge / custom) ===== */
const params = new URLSearchParams(window.location.search);
const isTestPage = Boolean(document.getElementById("typing-input"));
const isChallengeMode = params.get("challenge") === "1";
const isCustomMode = params.get("custom") === "1";

const customPassage = isCustomMode
    ? String(sessionStorage.getItem("typingCustomPassage") || "")
    : "";

let DURATION = isTestPage ? (Number(params.get("duration")) || 30) : 30;
let DIFFICULTY = isTestPage ? (params.get("difficulty") || "easy") : "easy";

if (isChallengeMode) {
    const challenge = getChallengeForToday();
    DURATION = challenge.duration;
    DIFFICULTY = challenge.difficulty;
}

if (isTestPage && !isCustomMode && (!passages[DURATION] || !passages[DURATION][DIFFICULTY])) {
    DURATION = 30;
    DIFFICULTY = "easy";
}

const passageText = isCustomMode
    ? customPassage
    : (isTestPage ? passages[DURATION][DIFFICULTY] : "");

/* ===== Safe storage helpers ===== */
function safeParseJson(raw, fallback) {
    if (raw === null || raw === undefined) return fallback;
    try {
        const parsed = JSON.parse(raw);
        return parsed === null ? fallback : parsed;
    } catch (error) {
        return fallback;
    }
}

function safeGetArray(key) {
    const parsed = safeParseJson(localStorage.getItem(key), []);
    return Array.isArray(parsed)
        ? parsed.filter(e => e && typeof e === "object" && !Array.isArray(e))
        : [];
}

function safeGetObject(key) {
    const parsed = safeParseJson(localStorage.getItem(key), null);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
}

function todayKey(date) {
    const d = date || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
}

function parseDateValue(value) {
    if (!value) return null;
    const parsed = new Date(value);
    return isNaN(parsed.getTime()) ? null : parsed;
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

/* ===== Aggregate stats (from real history) ===== */
function getAggregateStats() {
    const history = safeGetArray(HISTORY_KEY);
    const dailyRaw = safeParseJson(localStorage.getItem(DAILY_KEY), null);
    let dailyEntries = [];

    if (Array.isArray(dailyRaw)) {
        dailyEntries = dailyRaw.filter(d => d && d.completed);
    } else if (dailyRaw && typeof dailyRaw === "object") {
        dailyEntries = Object.keys(dailyRaw)
            .map(k => Object.assign({ date: k }, dailyRaw[k]))
            .filter(d => d && d.completed);
    }

    const tests = history.filter(e => typeof e.wpm === "number" && isFinite(e.wpm));
    const totalTests = tests.length;
    const avgWpm = totalTests
        ? Math.round(tests.reduce((sum, e) => sum + e.wpm, 0) / totalTests)
        : 0;
    const bestWpm = totalTests ? Math.max.apply(null, tests.map(e => e.wpm)) : 0;
    const avgAccuracy = totalTests
        ? Math.round(tests.reduce((sum, e) => sum + (Number(e.accuracy) || 0), 0) / totalTests)
        : 0;
    const hasPerfectAccuracy = tests.some(e => Number(e.accuracy) === 100);

    return {
        totalTests,
        avgWpm,
        bestWpm,
        avgAccuracy,
        averageAccuracy: avgAccuracy,
        hasPerfectAccuracy,
        dailyChallenges: dailyEntries.length,
        history: tests
    };
}

/* ===== Achievements ===== */
function getUnlockedIds() {
    return safeGetArray(ACHIEVEMENTS_KEY).map(a => String(a && a.id ? a.id : a)).filter(Boolean);
}

function evaluateAchievements() {
    const stats = getAggregateStats();
    const unlocked = new Set(getUnlockedIds());

    ACHIEVEMENTS.forEach(achievement => {
        if (achievement.check(stats)) unlocked.add(achievement.id);
    });

    const result = ACHIEVEMENTS.map(a => ({ ...a, unlocked: unlocked.has(a.id) }));
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(result.filter(a => a.unlocked)));
    return result;
}

/* ===== Streak & daily challenge ===== */
function getStreak() {
    const saved = safeGetObject(STREAK_KEY);
    const lastDate = saved.lastDate ? parseDateValue(saved.lastDate) : null;
    const streak = Number(saved.streak) || 0;
    return { lastDate, streak: isFinite(streak) ? streak : 0 };
}

function getChallengeForToday() {
    const today = todayKey();
    let hash = 0;
    for (let i = 0; i < today.length; i++) {
        hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
    }
    return {
        date: today,
        passage: CHALLENGE_POOL[hash % CHALLENGE_POOL.length],
        difficulty: "medium",
        duration: 60
    };
}

function getDailyStatus() {
    const today = todayKey();
    const saved = safeGetObject(DAILY_KEY);
    const todayEntry = saved[today];
    const streakInfo = getStreak();
    return {
        today,
        completed: Boolean(todayEntry && todayEntry.completed),
        todayWpm: todayEntry ? Number(todayEntry.wpm) || 0 : 0,
        todayAccuracy: todayEntry ? Number(todayEntry.accuracy) || 0 : 0,
        streak: streakInfo.streak,
        lastDate: streakInfo.lastDate
    };
}

function recordDailyCompletion(wpm, accuracy) {
    const today = todayKey();
    const existing = safeGetObject(DAILY_KEY);
    const prev = existing[today];

    if (prev && prev.completed) {
        return { isNewDay: false, alreadyCompletedToday: true, daily: existing };
    }

    const streakInfo = getStreak();
    let streak = streakInfo.streak;

    if (streakInfo.lastDate) {
        const last = parseDateValue(streakInfo.lastDate);
        if (last) {
            const todayDate = new Date(today + "T00:00:00");
            const lastDate = new Date(last.getFullYear(), last.getMonth(), last.getDate());
            const diffDays = Math.round((todayDate - lastDate) / 86400000);
            streak = diffDays === 1 ? streak + 1 : 1;
        } else {
            streak = 1;
        }
    } else {
        streak = 1;
    }

    const updated = Object.assign({}, existing, {
        [today]: { date: today, completed: true, wpm: Number(wpm) || 0, accuracy: Number(accuracy) || 0 }
    });

    localStorage.setItem(DAILY_KEY, JSON.stringify(updated));
    localStorage.setItem(STREAK_KEY, JSON.stringify({ lastDate: today, streak: streak }));

    return { isNewDay: true, alreadyCompletedToday: false, daily: updated, streak };
}

/* ===== Keyboard mistakes / heatmap ===== */
function getMistakeCounts() {
    const raw = safeGetObject(MISTAKES_KEY);
    const counts = {};
    Object.keys(raw).forEach(key => {
        const value = Number(raw[key]);
        if (!isFinite(value) || value <= 0) return;
        const normalized = normalizeKey(key);
        counts[normalized] = (counts[normalized] || 0) + value;
    });
    return counts;
}

function normalizeKey(key) {
    if (key === " ") return "Space";
    if (key === "Tab" || key === "Enter" || key === "Backspace" || key === "Shift" ||
        key === "Caps" || key === "Ctrl" || key === "Alt" || key === "Win" || key === "Menu") {
        return key;
    }
    if (key.length === 1) {
        // normalize uppercase letters to lowercase; keep symbols/punctuation as-is
        if (key >= "A" && key <= "Z") return key.toLowerCase();
        return key;
    }
    return key;
}

function recordMistakes(typedText, expectedText) {
    const counts = getMistakeCounts();
    const length = Math.min(typedText.length, expectedText.length);

    for (let i = 0; i < length; i++) {
        if (typedText[i] !== expectedText[i]) {
            const key = normalizeKey(expectedText[i]);
            counts[key] = (counts[key] || 0) + 1;
        }
    }

    for (let i = expectedText.length; i < typedText.length; i++) {
        const key = normalizeKey(typedText[i]);
        counts[key] = (counts[key] || 0) + 1;
    }

    localStorage.setItem(MISTAKES_KEY, JSON.stringify(counts));
}

/* ===== Leaderboard (local only) ===== */
function getLeaderboardEntries() {
    const raw = safeParseJson(localStorage.getItem(LEADERBOARD_KEY), []);
    if (!Array.isArray(raw)) return [];
    return raw.filter(e => e && typeof e === "object" && !Array.isArray(e));
}

function getUsername() {
    return String(localStorage.getItem(USERNAME_KEY) || "").trim();
}

function setUsername(name) {
    const clean = String(name || "").trim().slice(0, 24);
    if (clean) {
        localStorage.setItem(USERNAME_KEY, clean);
        return true;
    }
    return false;
}

function saveLocalRun(wpm, accuracy) {
    const username = getUsername();
    if (!username) return false;

    const entries = getLeaderboardEntries();
    const existingIndex = entries.findIndex(e => e.username === username);
    const run = { username, wpm: Number(wpm) || 0, accuracy: Number(accuracy) || 0, date: new Date().toISOString() };

    if (existingIndex >= 0) {
        const current = entries[existingIndex];
        if (run.wpm >= Number(current.wpm || 0) ||
            (run.wpm === Number(current.wpm || 0) && run.accuracy >= Number(current.accuracy || 0))) {
            entries[existingIndex] = run;
        }
    } else {
        entries.push(run);
    }

    entries.sort((a, b) => (Number(b.wpm) - Number(a.wpm)) || (Number(b.accuracy) - Number(a.accuracy)));
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries.slice(0, 50)));
    return true;
}

/* ===== Theme (shared) ===== */
function applyTheme() {
    const toggle = document.getElementById("theme-toggle");
    const isLight = document.body.classList.contains("light-mode");

    if (toggle) {
        toggle.textContent = isLight ? "🌙 Dark Mode" : "☀️ Light Mode";
    }

    localStorage.setItem(THEME_KEY, isLight ? "light" : "dark");
}

function initTheme() {
    if (localStorage.getItem(THEME_KEY) === "light") {
        document.body.classList.add("light-mode");
    }

    const toggle = document.getElementById("theme-toggle");

    if (toggle) {
        toggle.textContent = document.body.classList.contains("light-mode")
            ? "🌙 Dark Mode"
            : "☀️ Light Mode";

        toggle.addEventListener("click", () => {
            document.body.classList.toggle("light-mode");
            applyTheme();
        });
    }
}

/* ===== Shared navigation ===== */
function initNav() {
    const nav = document.getElementById("main-nav");
    if (!nav) return;

    const current = resolveActivePage();
    nav.querySelectorAll("[data-nav]").forEach(link => {
        if (link.dataset.nav === current) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function resolveActivePage() {
    const page = window.location.pathname.split("/").pop() || "index.html";
    if (page === "test.html" || page === "custom.html") return page === "custom.html" ? "custom" : "test";
    if (page === "challenge.html") return "challenge";
    if (page === "achievements.html") return "achievements";
    if (page === "leaderboard.html") return "leaderboard";
    if (page === "heatmap.html") return "heatmap";
    if (page === "analytics.html") return "analytics";
    return "index";
}

/* ===== Test engine (standard / challenge / custom) ===== */
function initTestPage() {
    const passageElement = document.getElementById("passage");
    const input = document.getElementById("typing-input");
    const timeElement = document.getElementById("time");
    const wpmElement = document.getElementById("wpm");
    const accuracyElement = document.getElementById("accuracy");
    const bestElement = document.getElementById("best");
    const bestStatElement = document.getElementById("best-stat");
    const errorsElement = document.getElementById("errors");
    const statusElement = document.getElementById("status");
    const progressElement = document.getElementById("progress");
    const resultElement = document.getElementById("result");

    if (!passageElement || !input || !timeElement || !wpmElement ||
        !accuracyElement || !bestElement || !bestStatElement ||
        !errorsElement || !statusElement || !progressElement || !resultElement) {
        return;
    }

    const difficultyDisplay = document.getElementById("difficulty-display");
    if (difficultyDisplay) {
        const levelLabel = DIFFICULTY.charAt(0).toUpperCase() + DIFFICULTY.slice(1);
        const timeLabel = DURATION + " second" + (DURATION === 1 ? "" : "s");
        difficultyDisplay.textContent = "Difficulty: " + levelLabel + " • " + timeLabel;
    }

    let startTime = null;
    let timer = null;
    let finished = false;
    let bestWpm = Number(localStorage.getItem(BEST_KEY)) || 0;

    function displayPassage() {
        passageElement.replaceChildren();
        for (const character of passageText) {
            const letter = document.createElement("span");
            letter.textContent = character === " " ? "\u00A0" : character;
            passageElement.appendChild(letter);
        }
    }

    function getStats() {
        const typedText = input.value;
        let correctCharacters = 0;
        let errors = 0;

        for (let i = 0; i < typedText.length; i++) {
            if (i < passageText.length && typedText[i] === passageText[i]) {
                correctCharacters++;
            } else {
                errors++;
            }
        }

        const accuracy = typedText.length === 0
            ? 100
            : Math.round((correctCharacters / typedText.length) * 100);

        const elapsedSeconds = startTime === null
            ? 0
            : Math.min((Date.now() - startTime) / 1000, DURATION);

        const elapsedMinutes = elapsedSeconds / 60;

        const wpm = elapsedMinutes > 0
            ? Math.round((correctCharacters / 5) / elapsedMinutes)
            : 0;

        return { typedText, correctCharacters, errors, accuracy, elapsedSeconds, wpm };
    }

    function updateScreen() {
        const stats = getStats();
        const letters = passageElement.querySelectorAll("span");
        const typedLength = stats.typedText.length;
        const caretIndex = typedLength < passageText.length ? typedLength : passageText.length - 1;

        letters.forEach((letter, index) => {
            letter.className = "";
            if (index < typedLength) {
                const matches = index < passageText.length &&
                    stats.typedText[index] === passageText[index];
                letter.classList.add(matches ? "correct" : "incorrect");
            }
            if (index === caretIndex) letter.classList.add("current");
        });

        const remaining = Math.max(0, DURATION - Math.floor(stats.elapsedSeconds));
        timeElement.textContent = remaining + "s";
        wpmElement.textContent = stats.wpm;
        accuracyElement.textContent = stats.accuracy + "%";
        errorsElement.textContent = "Errors: " + stats.errors;
        bestElement.textContent = bestWpm;
        bestStatElement.textContent = bestWpm;

        const progress = Math.min((typedLength / passageText.length) * 100, 100);
        progressElement.style.width = progress + "%";
    }

    function startTest() {
        if (startTime !== null || finished) return;
        startTime = Date.now();
        statusElement.textContent = "Test in progress...";

        timer = setInterval(() => {
            updateScreen();
            if (getStats().elapsedSeconds >= DURATION) finishTest();
        }, 100);
    }

    function finishTest() {
        if (finished) return;
        finished = true;
        clearInterval(timer);
        timer = null;
        input.disabled = true;

        const stats = getStats();

        recordMistakes(stats.typedText, passageText);

        let history = [];
        try {
            history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
        } catch (error) {
            history = [];
        }
        if (!Array.isArray(history)) history = [];

        const validHistory = history.filter(
            e => e && typeof e === "object" && !Array.isArray(e)
        );

        validHistory.unshift({
            date: new Date().toLocaleString(),
            duration: DURATION,
            difficulty: DIFFICULTY,
            wpm: stats.wpm,
            accuracy: stats.accuracy,
            errors: stats.errors
        });

        localStorage.setItem(HISTORY_KEY, JSON.stringify(validHistory.slice(0, MAX_HISTORY)));

        if (stats.wpm > bestWpm) {
            bestWpm = stats.wpm;
            localStorage.setItem(BEST_KEY, bestWpm);
        }

        let dailyResult = null;
        if (isChallengeMode) {
            dailyResult = recordDailyCompletion(stats.wpm, stats.accuracy);
        }

        saveLocalRun(stats.wpm, stats.accuracy);
        const previouslyUnlocked = new Set(getUnlockedIds());
        const achievements = evaluateAchievements();

        displayHistory();
        updateScreen();

        statusElement.textContent = "Test completed!";
        resultElement.hidden = false;

        document.getElementById("final-wpm").textContent = stats.wpm;
        document.getElementById("final-accuracy").textContent = stats.accuracy + "%";
        document.getElementById("final-errors").textContent = stats.errors;

        const isBest = stats.wpm > 0 && stats.wpm >= bestWpm;
        let bestHtml = "Best WPM: <strong>" + bestWpm + "</strong>" + (isBest ? " — new best!" : "");
        if (isChallengeMode) {
            bestHtml += "<br>Daily: " + (dailyResult && dailyResult.alreadyCompletedToday
                ? "already completed today"
                : "completed today! Streak: " + (dailyResult ? dailyResult.streak : 0));
        }
        document.getElementById("result-best").innerHTML = bestHtml;

        const newBadges = achievements.filter(a => a.unlocked && !previouslyUnlocked.has(a.id));
        const badgesEl = document.getElementById("result-badges");
        if (badgesEl) {
            badgesEl.innerHTML = newBadges.length
                ? '<p class="result-badges-title">New badges:</p>' +
                    newBadges.map(b => '<span class="badge-pill">' + escapeHtml(b.icon + " " + b.name) + "</span>").join("")
                : "";
        }

        document.getElementById("result-message").textContent =
            stats.accuracy >= 95
                ? "Excellent accuracy! Keep it up."
                : stats.accuracy >= 85
                    ? "Great job — a little more accuracy will push your speed higher."
                    : "Good effort! Focus on accuracy and keep practising.";

        resultElement.setAttribute("tabindex", "-1");
        resultElement.focus({ preventScroll: true });
    }

    function resetTest() {
        clearInterval(timer);
        timer = null;
        startTime = null;
        finished = false;
        input.value = "";
        input.disabled = false;
        resultElement.hidden = true;
        statusElement.textContent = "Click in the text area and start typing!";
        displayPassage();
        updateScreen();
        input.focus({ preventScroll: true });
    }

    function displayHistory() {
        const historyList = document.getElementById("history-list");
        if (!historyList) return;

        const history = safeGetArray(HISTORY_KEY);
        if (history.length === 0) {
            historyList.innerHTML = '<p class="history-empty">No completed tests yet.</p>';
            return;
        }

        historyList.innerHTML = history.map(test => {
            const difficulty = String(test.difficulty || "easy");
            const duration = Number(test.duration) || 0;
            const wpm = Number(test.wpm) || 0;
            const accuracy = Number(test.accuracy) || 0;
            const errors = Number(test.errors) || 0;
            const isBest = wpm > 0 && wpm >= bestWpm;

            return (
                '<div class="history-item">' +
                    '<span class="h-date">' + escapeHtml(String(test.date || "")) + "</span>" +
                    '<div class="h-metric"><span class="h-label">Duration</span><span class="h-value">' + duration + " sec</span></div>" +
                    '<div class="h-metric"><span class="h-label">Difficulty</span><span class="h-value">' +
                        escapeHtml(difficulty.charAt(0).toUpperCase() + difficulty.slice(1)) + "</span></div>" +
                    '<div class="h-metric"><span class="h-label">WPM</span><span class="h-value' + (isBest ? " is-success" : "") + '">' +
                        wpm + (isBest ? " 🏆" : "") + "</span></div>" +
                    '<div class="h-metric"><span class="h-label">Accuracy</span><span class="h-value">' + accuracy + "%</span></div>" +
                    '<div class="h-metric"><span class="h-label">Errors</span><span class="h-value' + (errors > 0 ? " is-danger" : "") + '">' + errors + "</span></div>" +
                "</div>"
            );
        }).join("");
    }

    input.addEventListener("input", () => {
        if (finished) return;
        if (input.value.length > 0) startTest();
        updateScreen();
        if (input.value.length >= passageText.length) finishTest();
    });

    const restartButton = document.getElementById("restart");
    if (restartButton) restartButton.addEventListener("click", resetTest);

    const tryAgainButton = document.getElementById("try-again");
    if (tryAgainButton) tryAgainButton.addEventListener("click", resetTest);

    const homeButton = document.getElementById("home-button");
    if (homeButton) homeButton.addEventListener("click", () => { window.location.href = "index.html"; });

    const resultHomeButton = document.getElementById("result-home");
    if (resultHomeButton) resultHomeButton.addEventListener("click", () => { window.location.href = "index.html"; });

    displayPassage();
    updateScreen();
    displayHistory();
}

/* ===== Home page ===== */
function initHomePage() {
    const startTestButton = document.getElementById("start-test");
    if (!startTestButton) return;

    const homeBest = document.getElementById("home-best");
    if (homeBest) homeBest.textContent = Number(localStorage.getItem(BEST_KEY)) || 0;

    let selectedDuration = 30;
    let selectedDifficulty = "easy";

    const difficultyButtons = document.querySelectorAll(".difficulty-btn");
    const timeButtons = document.querySelectorAll(".time-btn");

    difficultyButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedDifficulty = button.dataset.level;
            difficultyButtons.forEach(item => item.classList.remove("active"));
            button.classList.add("active");
        });
    });

    timeButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedDuration = Number(button.dataset.time);
            timeButtons.forEach(item => item.classList.remove("active"));
            button.classList.add("active");
        });
    });

    startTestButton.addEventListener("click", () => {
        window.location.href = "test.html?duration=" + selectedDuration +
            "&difficulty=" + selectedDifficulty;
    });
}

/* ===== Page: Analytics ===== */
function initAnalyticsPage() {
    if (!document.getElementById("analytics-content")) return;

    renderAnalytics(getAggregateStats());

    const refresh = document.getElementById("analytics-refresh");
    if (refresh) refresh.addEventListener("click", () => renderAnalytics(getAggregateStats()));
}

function sortedHistory() {
    return getAggregateStats().history.slice().sort((a, b) => {
        const da = parseDateValue(a.date);
        const db = parseDateValue(b.date);
        return (da ? da.getTime() : 0) - (db ? db.getTime() : 0);
    });
}

function renderAnalytics(stats) {
    const metrics = document.getElementById("analytics-metrics");
    if (metrics) {
        metrics.innerHTML = [
            { label: "Average WPM", value: String(stats.avgWpm), icon: "⚡" },
            { label: "Highest WPM", value: String(stats.bestWpm), icon: "🏆" },
            { label: "Average Accuracy", value: stats.totalTests ? stats.avgAccuracy + "%" : "—", icon: "🎯" },
            { label: "Total Tests", value: String(stats.totalTests), icon: "📝" }
        ].map(c => (
            '<div class="stat-card"><p><span aria-hidden="true">' + c.icon + "</span> " +
                escapeHtml(c.label) + "</p><h2 class=\"stat-value\">" + escapeHtml(c.value) + "</h2></div>"
        )).join("");
    }

    const chart = document.getElementById("analytics-chart");
    if (!chart) return;

    const history = sortedHistory();
    if (history.length === 0) {
        chart.innerHTML = '<div class="empty-state"><h3>No data yet</h3><p>Complete a typing test to see your WPM and accuracy trends here.</p></div>';
        return;
    }

    const wpmValues = history.map(e => Number(e.wpm) || 0);
    const accValues = history.map(e => Number(e.accuracy) || 0);
    const labels = history.map((e, i) => {
        const d = parseDateValue(e.date);
        return d ? (d.getMonth() + 1) + "/" + d.getDate() : "#" + (i + 1);
    });

    chart.innerHTML = buildSvgLineChart(wpmValues, accValues, labels, "WPM and accuracy over time");
    renderAnalyticsTable(history);
}

function renderAnalyticsTable(history) {
    const tbody = document.querySelector("#analytics-table tbody");
    if (!tbody) return;

    if (history.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="leaderboard-empty">No completed tests yet.</td></tr>';
        return;
    }

    tbody.innerHTML = history.map(e => {
        const d = parseDateValue(e.date);
        const dateText = d ? d.toLocaleDateString() + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : escapeHtml(String(e.date || ""));
        const difficulty = String(e.difficulty || "easy");
        return (
            "<tr>" +
                "<td>" + dateText + "</td>" +
                "<td>" + (Number(e.duration) || 0) + " sec</td>" +
                "<td>" + escapeHtml(difficulty.charAt(0).toUpperCase() + difficulty.slice(1)) + "</td>" +
                "<td>" + (Number(e.wpm) || 0) + "</td>" +
                "<td>" + (Number(e.accuracy) || 0) + "%</td>" +
                "<td>" + (Number(e.errors) || 0) + "</td>" +
            "</tr>"
        );
    }).join("");
}

function buildSvgLineChart(wpmValues, accValues, labels, caption) {
    const width = 720, height = 320;
    const pad = { top: 24, right: 24, bottom: 44, left: 56 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const max = Math.max.apply(null, wpmValues.concat(accValues, [10]));
    const n = Math.max(1, wpmValues.length);

    const x = i => pad.left + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW);
    const y = v => pad.top + plotH - (v / max) * plotH;

    const points = vals => vals.map((v, i) => x(i) + "," + y(v)).join(" ");

    let grid = "";
    for (let g = 0; g <= 4; g++) {
        const value = (max / 4) * g;
        const yy = y(value);
        grid += '<line x1="' + pad.left + '" y1="' + yy + '" x2="' + (pad.left + plotW) + '" y2="' + yy + '" class="chart-grid" />';
        grid += '<text x="' + (pad.left - 10) + '" y="' + (yy + 4) + '" class="chart-axis" text-anchor="end">' + Math.round(value) + "</text>";
    }

    let xLabels = "";
    const step = Math.max(1, Math.ceil(labels.length / 8));
    labels.forEach((label, i) => {
        if (i % step === 0 || i === labels.length - 1) {
            xLabels += '<text x="' + x(i) + '" y="' + (height - 16) + '" class="chart-axis" text-anchor="middle">' +
                escapeHtml(label) + "</text>";
        }
    });

    const area = pad.left + "," + y(0) + " " + points(wpmValues) + " " + x(n - 1) + "," + y(0);

    return (
        '<div class="chart-wrap">' +
            '<svg viewBox="0 0 ' + width + " " + height + '" class="chart-svg" role="img" aria-label="' +
            escapeHtml(caption) + ' line chart">' +
                grid +
                '<polygon class="chart-area" points="' + area + '" />' +
                '<polyline class="chart-line chart-line-wpm" points="' + points(wpmValues) + '" />' +
                '<polyline class="chart-line chart-line-acc" points="' + points(accValues) + '" />' +
                xLabels +
            "</svg>" +
            '<div class="chart-legend">' +
                '<span><i class="legend-dot wpm"></i>WPM</span>' +
                '<span><i class="legend-dot acc"></i>Accuracy</span>' +
            "</div>" +
        "</div>"
    );
}

/* ===== Page: Daily Challenge ===== */
function initChallengePage() {
    if (!document.getElementById("challenge-setup")) return;

    const challenge = getChallengeForToday();
    const status = getDailyStatus();

    const dateEl = document.getElementById("challenge-date");
    if (dateEl) dateEl.textContent = "Today: " + challenge.date;

    const metaEl = document.getElementById("challenge-meta");
    if (metaEl) metaEl.textContent = "Difficulty: Medium • 60 seconds";

    const passageEl = document.getElementById("challenge-passage");
    if (passageEl) passageEl.textContent = challenge.passage;

    const statusEl = document.getElementById("challenge-status");
    if (statusEl) {
        statusEl.textContent = status.completed
            ? "Completed today! Best: " + status.todayWpm + " WPM • " + status.todayAccuracy + "% accuracy"
            : "Not completed yet. Type the passage to earn today's credit.";
        statusEl.classList.toggle("is-completed", status.completed);
    }

    const streakEl = document.getElementById("challenge-streak");
    if (streakEl) streakEl.textContent = "Current streak: " + status.streak + " day" + (status.streak === 1 ? "" : "s");

    const startBtn = document.getElementById("challenge-start");
    if (startBtn) {
        if (status.completed) {
            startBtn.disabled = true;
            startBtn.textContent = "Already completed today";
        } else {
            startBtn.addEventListener("click", () => {
                window.location.href = "test.html?duration=" + challenge.duration +
                    "&difficulty=" + challenge.difficulty + "&challenge=1";
            });
        }
    }
}

/* ===== Page: Achievements ===== */
function initAchievementsPage() {
    if (!document.getElementById("achievements-grid")) return;

    const list = evaluateAchievements();
    const grid = document.getElementById("achievements-grid");

    grid.innerHTML = list.map(a => (
        '<div class="badge-card ' + (a.unlocked ? "unlocked" : "locked") + '">' +
            '<div class="badge-icon" aria-hidden="true">' + (a.unlocked ? a.icon : "🔒") + "</div>" +
            '<h3>' + escapeHtml(a.name) + "</h3>" +
            '<p>' + escapeHtml(a.desc) + "</p>" +
            '<span class="badge-status">' + (a.unlocked ? "Unlocked" : "Locked") + "</span>" +
        "</div>"
    )).join("");

    const count = document.getElementById("achievements-count");
    if (count) {
        const unlockedCount = list.filter(a => a.unlocked).length;
        count.textContent = unlockedCount + " of " + list.length + " unlocked";
    }
}

/* ===== Page: Leaderboard (local only) ===== */
function initLeaderboardPage() {
    if (!document.getElementById("leaderboard-panel")) return;

    const usernameInput = document.getElementById("username-input");
    const usernameLabel = document.getElementById("username-label");
    const tbody = document.getElementById("leaderboard-body");
    const note = document.getElementById("leaderboard-note");

    const render = () => {
        const username = getUsername();
        if (usernameLabel) usernameLabel.textContent = username || "not set";

        const entries = getLeaderboardEntries();
        if (tbody) {
            if (entries.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="leaderboard-empty">No local runs yet. Complete a test with a username set to appear here.</td></tr>';
            } else {
                tbody.innerHTML = entries.map((e, i) => (
                    "<tr>" +
                        "<td class=\"lb-rank\">" + (i + 1) + "</td>" +
                        "<td>" + escapeHtml(e.username) + "</td>" +
                        "<td>" + (Number(e.wpm) || 0) + " WPM</td>" +
                        "<td>" + (Number(e.accuracy) || 0) + "%</td>" +
                    "</tr>"
                )).join("");
            }
        }

        if (note) {
            note.textContent = entries.length === 0
                ? "This is a local leaderboard stored in your browser. A shared/online leaderboard requires a backend and user accounts."
                : "Showing your browser's local leaderboard only. Shared rankings require a backend.";
        }
    };

    if (usernameInput) {
        const saveUsernameBtn = document.getElementById("save-username");
        const applyUsername = () => {
            if (setUsername(usernameInput.value)) {
                usernameInput.value = getUsername();
                render();
            } else {
                usernameInput.value = getUsername();
            }
        };
        if (saveUsernameBtn) saveUsernameBtn.addEventListener("click", applyUsername);
        usernameInput.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                applyUsername();
            }
        });
    }

    const saveRun = document.getElementById("save-run");
    if (saveRun) saveRun.addEventListener("click", () => {
        const wpm = Number(document.getElementById("run-wpm") && document.getElementById("run-wpm").value) || 0;
        const accuracy = Number(document.getElementById("run-accuracy") && document.getElementById("run-accuracy").value) || 0;
        if (!getUsername()) {
            alert("Please set a username first.");
            return;
        }
        saveLocalRun(wpm, accuracy);
        render();
    });

    render();
}

/* ===== Page: Custom Practice ===== */
function initCustomPage() {
    if (!document.getElementById("custom-passage-input")) return;

    const passageInput = document.getElementById("custom-passage-input");
    const durationInput = document.getElementById("custom-duration");
    const startBtn = document.getElementById("custom-start");
    const errorEl = document.getElementById("custom-error");

    if (startBtn) {
        startBtn.addEventListener("click", () => {
            const passage = String(passageInput.value || "").trim();
            if (!passage) {
                if (errorEl) {
                    errorEl.textContent = "Please enter or paste a passage before starting.";
                    errorEl.hidden = false;
                }
                return;
            }
            if (errorEl) errorEl.hidden = true;

            sessionStorage.setItem("typingCustomPassage", passage);
            const duration = Number(durationInput && durationInput.value) || 60;
            window.location.href = "test.html?custom=1&duration=" + duration;
        });
    }
}

/* ===== Page: Heatmap ===== */
function initHeatmapPage() {
    if (!document.getElementById("heatmap") && !document.getElementById("heatmap-container")) return;

    const container = document.getElementById("heatmap-container");
    const counts = getMistakeCounts();
    const totalErrors = Object.keys(counts).reduce((sum, k) => sum + counts[k], 0);

    const empty = document.getElementById("heatmap-empty");
    const heatmap = document.getElementById("heatmap");
    const summary = document.getElementById("heatmap-summary");

    if (summary) {
        summary.textContent = totalErrors === 0
            ? "No keyboard data yet. Complete a test to see which keys you mispress most."
            : "Total tracked mistakes: " + totalErrors;
    }

    if (empty) empty.hidden = totalErrors !== 0;
    if (heatmap) heatmap.hidden = totalErrors === 0;

    if (totalErrors === 0 || !heatmap) return;

    const max = Math.max.apply(null, Object.keys(counts).map(k => counts[k]));

    const knownKeys = new Set(KEY_ROWS.flat());
    const extraKeys = Object.keys(counts).filter(k => !knownKeys.has(k));

    const rows = extraKeys.length ? KEY_ROWS.concat([extraKeys]) : KEY_ROWS;

    heatmap.innerHTML = rows.map(row => (
        '<div class="kb-row">' + row.map(key => {
            const count = counts[key] || 0;
            const intensity = count === 0 ? 0 : Math.min(1, count / max);
            const label = key === " " ? "Space" : key;
            return '<div class="kb-key' + (count > 0 ? " has-errors" : "") + '" style="--heat:' + intensity + '" title="' +
                escapeHtml(label) + ": " + count + " error" + (count === 1 ? "" : "s") + '">' +
                '<span class="kb-key-label">' + escapeHtml(label.length > 6 ? label : label) + "</span>" +
                (count > 0 ? '<span class="kb-key-count">' + count + "</span>" : "") +
            "</div>";
        }).join("") + "</div>"
    )).join("");
}

/* ===== Dispatch ===== */
initTheme();
initNav();

if (isTestPage) {
    initTestPage();
} else if (document.getElementById("start-test")) {
    initHomePage();
} else if (document.getElementById("analytics-content")) {
    initAnalyticsPage();
} else if (document.getElementById("challenge-setup")) {
    initChallengePage();
} else if (document.getElementById("achievements-grid")) {
    initAchievementsPage();
} else if (document.getElementById("leaderboard-panel")) {
    initLeaderboardPage();
} else if (document.getElementById("custom-passage-input")) {
    initCustomPage();
} else if (document.getElementById("heatmap") || document.getElementById("heatmap-container")) {
    initHeatmapPage();
}