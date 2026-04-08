// quiz-client.js
let currentUser = null;
let current = 0;
let userAnswers = {};
let test = [];
let currentTestId = null;
let hintsRemaining = parseInt(localStorage.getItem("hintsRemaining") || "3");
let usedHints = JSON.parse(localStorage.getItem("usedHints") || "[]");

// ========== ЗАГРУЗКА ПОЛЬЗОВАТЕЛЯ ==========
function loadCurrentUser() {
    const stored = localStorage.getItem("currentUser");
    if (stored) {
        const userData = JSON.parse(stored);
        const users = JSON.parse(localStorage.getItem("users") || "[]");
        const fullUser = users.find(u => u.nickname === userData.nickname);
        if (fullUser) {
            currentUser = fullUser;
            return true;
        }
    }
    return false;
}

function saveCurrentUserToStorage() {
    if (currentUser) {
        const users = JSON.parse(localStorage.getItem("users") || "[]");
        const index = users.findIndex(u => u.nickname === currentUser.nickname);
        if (index !== -1) {
            users[index] = currentUser;
            localStorage.setItem("users", JSON.stringify(users));
        }
    }
}

// ========== ПРОФИЛЬ ==========
function updateProfileDisplay() {
    const profileCircle = document.getElementById("profileCircle");
    const profileName = document.getElementById("profileName");
    const profileInitial = document.getElementById("profileInitial");
    
    if (currentUser && profileCircle) {
        const initial = currentUser.nickname.charAt(0).toUpperCase();
        profileInitial.textContent = initial;
        profileName.textContent = currentUser.nickname;
    }
}

function showUserResults() {
    if (!currentUser) return;
    
    const modal = document.getElementById("userResultsModal");
    const resultsList = document.getElementById("userResultsList");
    
    if (!currentUser.results || currentUser.results.length === 0) {
        resultsList.innerHTML = '<div class="info-box">📭 У вас пока нет пройденных тестов. Пройдите первый тест!</div>';
    } else {
        const sortedResults = [...currentUser.results].reverse();
        resultsList.innerHTML = sortedResults.map((result, idx) => `
            <div class="user-result-item ${result.percentage >= 70 ? 'high' : result.percentage >= 50 ? 'medium' : 'low'}">
                <div class="result-date">📅 ${result.date}</div>
                <div class="result-level">🎯 ${getLevelName(result.level)}</div>
                <div class="result-score">📊 ${result.score}/${result.total} (${result.percentage}%)</div>
                <div class="result-feedback">${getFeedback(result.percentage)}</div>
                <button class="btn-small" onclick="viewDetailedResult(${idx})">📖 Детальный разбор</button>
            </div>
        `).join("");
    }
    
    modal.style.display = "flex";
}

function closeUserResults() {
    document.getElementById("userResultsModal").style.display = "none";
}

function viewDetailedResult(index) {
    if (!currentUser || !currentUser.results) return;
    const result = currentUser.results[currentUser.results.length - 1 - index];
    if (result && result.detailedResults) {
        localStorage.setItem("detailedResults", JSON.stringify(result.detailedResults));
        localStorage.setItem("finalScore", `${result.score}/${result.total}`);
        localStorage.setItem("finalPercentage", result.percentage);
        window.location.href = "results.html";
    }
}

function getLevelName(level) {
    const names = {
        "1-4": "🌟 1-4 класс",
        "5-8": "📚 5-8 класс",
        "9-11": "🚀 9-11 класс",
        "college": "🎓 Колледж",
        "iq": "🧠 IQ тест",
        "security": "🔐 Кибербезопасность"
    };
    return names[level] || level;
}

// ========== НАВИГАЦИЯ ==========
function goToLevelSelection() {
    if (confirm("Вы уверены? Прогресс текущего теста будет потерян.")) {
        window.location.href = "index.html";
    }
}

function useHint() {
    if (hintsRemaining <= 0) {
        alert("❌ У вас закончились подсказки!");
        return;
    }
    if (usedHints.includes(current)) {
        alert("💡 Подсказка для этого вопроса уже была использована!");
        return;
    }
    const q = test[current];
    if (!q || !q.hint) {
        alert("💡 Для этого вопроса нет подсказки.");
        return;
    }
    
    hintsRemaining--;
    usedHints.push(current);
    localStorage.setItem("hintsRemaining", hintsRemaining);
    localStorage.setItem("usedHints", JSON.stringify(usedHints));
    updateHintsDisplay();
    alert(`💡 ПОДСКАЗКА (осталось ${hintsRemaining}):\n\n${q.hint}`);
}

function updateHintsDisplay() {
    const hintsSpan = document.getElementById("hintsCount");
    if (hintsSpan) hintsSpan.textContent = hintsRemaining;
    const hintBtn = document.getElementById("hintBtn");
    if (hintBtn && hintsRemaining <= 0) {
        hintBtn.disabled = true;
        hintBtn.style.opacity = "0.5";
    }
}

// ========== RGB ==========
function toggleRGBCompact() {
    const content = document.getElementById("rgbContentCompact");
    const arrow = document.getElementById("rgbArrow");
    if (content && arrow) {
        if (content.style.display === "none") {
            content.style.display = "block";
            arrow.textContent = "▲";
        } else {
            content.style.display = "none";
            arrow.textContent = "▼";
        }
    }
}

function rgbToHex(r, g, b) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
}

function loadCompactRGBSettings() {
    const bgR = localStorage.getItem("bgRed") || "255";
    const bgG = localStorage.getItem("bgGreen") || "255";
    const bgB = localStorage.getItem("bgBlue") || "255";
    const textR = localStorage.getItem("textRed") || "0";
    const textG = localStorage.getItem("textGreen") || "0";
    const textB = localStorage.getItem("textBlue") || "0";
    const accentR = localStorage.getItem("accentRed") || "0";
    const accentG = localStorage.getItem("accentGreen") || "0";
    const accentB = localStorage.getItem("accentBlue") || "0";
    
    const bgPicker = document.getElementById("bgColorPicker");
    const textPicker = document.getElementById("textColorPicker");
    const accentPicker = document.getElementById("accentColorPicker");
    
    if (bgPicker) bgPicker.value = rgbToHex(parseInt(bgR), parseInt(bgG), parseInt(bgB));
    if (textPicker) textPicker.value = rgbToHex(parseInt(textR), parseInt(textG), parseInt(textB));
    if (accentPicker) accentPicker.value = rgbToHex(parseInt(accentR), parseInt(accentG), parseInt(accentB));
    
    applyCompactRGBToElements(bgR, bgG, bgB, textR, textG, textB, accentR, accentG, accentB);
}

function applyCompactRGB() {
    const bgColor = document.getElementById("bgColorPicker").value;
    const textColor = document.getElementById("textColorPicker").value;
    const accentColor = document.getElementById("accentColorPicker").value;
    
    const bgRgb = hexToRgb(bgColor);
    const textRgb = hexToRgb(textColor);
    const accentRgb = hexToRgb(accentColor);
    
    localStorage.setItem("bgRed", bgRgb.r);
    localStorage.setItem("bgGreen", bgRgb.g);
    localStorage.setItem("bgBlue", bgRgb.b);
    localStorage.setItem("textRed", textRgb.r);
    localStorage.setItem("textGreen", textRgb.g);
    localStorage.setItem("textBlue", textRgb.b);
    localStorage.setItem("accentRed", accentRgb.r);
    localStorage.setItem("accentGreen", accentRgb.g);
    localStorage.setItem("accentBlue", accentRgb.b);
    
    applyCompactRGBToElements(bgRgb.r, bgRgb.g, bgRgb.b, textRgb.r, textRgb.g, textRgb.b, accentRgb.r, accentRgb.g, accentRgb.b);
}

function applyCompactRGBToElements(bgR, bgG, bgB, tR, tG, tB, aR, aG, aB) {
    const bgColor = `rgb(${bgR}, ${bgG}, ${bgB})`;
    const textColor = `rgb(${tR}, ${tG}, ${tB})`;
    const accentColor = `rgb(${aR}, ${aG}, ${aB})`;
    
    document.body.style.backgroundColor = bgColor;
    document.body.style.color = textColor;
    document.documentElement.style.setProperty('--accent-color', accentColor);
    
    const btns = document.querySelectorAll('.btn-primary, .btn-nav');
    btns.forEach(btn => {
        if (!btn.classList.contains('hint-btn')) {
            btn.style.background = accentColor;
            btn.style.color = textColor;
        }
    });
}

function resetBgColor() {
    document.getElementById("bgColorPicker").value = "#ffffff";
    applyCompactRGB();
}

function resetTextColor() {
    document.getElementById("textColorPicker").value = "#000000";
    applyCompactRGB();
}

function resetAccentColor() {
    document.getElementById("accentColorPicker").value = "#000000";
    applyCompactRGB();
}

function setTheme(theme) {
    switch(theme) {
        case 'light':
            document.getElementById("bgColorPicker").value = "#ffffff";
            document.getElementById("textColorPicker").value = "#000000";
            document.getElementById("accentColorPicker").value = "#000000";
            break;
        case 'dark':
            document.getElementById("bgColorPicker").value = "#0f172a";
            document.getElementById("textColorPicker").value = "#ffffff";
            document.getElementById("accentColorPicker").value = "#3b82f6";
            break;
        case 'cyber':
            document.getElementById("bgColorPicker").value = "#0a0a2a";
            document.getElementById("textColorPicker").value = "#00ffcc";
            document.getElementById("accentColorPicker").value = "#ff00ff";
            break;
        case 'nature':
            document.getElementById("bgColorPicker").value = "#e8f5e9";
            document.getElementById("textColorPicker").value = "#2e7d32";
            document.getElementById("accentColorPicker").value = "#4caf50";
            break;
    }
    applyCompactRGB();
}

// ========== БАЗА ВОПРОСОВ ==========
const iqQuestions = [
    { type: "choice", q: "Продолжите ряд: 2, 4, 6, 8, ?", options: ["9", "10", "11", "12"], correct: 1, hint: "Числа увеличиваются на 2" },
    { type: "choice", q: "Что лишнее? Яблоко, Банан, Апельсин, Машина", options: ["Яблоко", "Банан", "Апельсин", "Машина"], correct: 3, hint: "Три предмета - фрукты, один - нет" },
    { type: "input", q: "Сколько углов у квадрата?", correct: "4", hint: "У квадрата 4 стороны и 4 угла" },
    { type: "input", q: "Сколько бит в байте?", correct: "8", hint: "1 байт = 8 бит" },
    { type: "choice", q: "Что такое компьютер?", options: ["Игрушка", "Электронное устройство", "Телевизор"], correct: 1, hint: "Компьютер обрабатывает данные" },
    { type: "truefalse", q: "Пингвины умеют летать? (да/нет)", correct: "нет", hint: "Пингвины - птицы, но не летают" },
    { type: "input", q: "2 + 2 × 2 = ?", correct: "6", hint: "Сначала умножение" },
    { type: "choice", q: "Что делает Ctrl+C?", options: ["Вставить", "Копировать", "Вырезать"], correct: 1, hint: "C = Copy" },
    { type: "truefalse", q: "RAM - постоянная память? (да/нет)", correct: "нет", hint: "RAM - оперативная, данные исчезают" },
    { type: "input", q: "Сколько будет 50% от 200?", correct: "100", hint: "50% = половина" },
    { type: "choice", q: "Какое число пропущено? 1, 3, 6, 10, ?, 21", options: ["13", "14", "15", "16"], correct: 2, hint: "Разница увеличивается на 1" },
    { type: "input", q: "Сколько нулей в числе миллион?", correct: "6", hint: "1 000 000" },
    { type: "choice", q: "Что такое алгоритм?", options: ["Последовательность действий", "Случайный набор", "Игра"], correct: 0, hint: "Алгоритм - пошаговая инструкция" },
    { type: "truefalse", q: "HTML - язык программирования? (да/нет)", correct: "нет", hint: "HTML - разметка" },
    { type: "input", q: "Расширение текстового файла?", correct: ".txt", alternatives: ["txt"], hint: "Блокнот создаёт .txt" },
    { type: "choice", q: "Что такое интернет?", options: ["Сеть компьютеров", "Программа", "Игра"], correct: 0, hint: "Глобальная сеть" },
    { type: "input", q: "Сколько секунд в часе?", correct: "3600", hint: "60 × 60 = 3600" },
    { type: "choice", q: "Что такое браузер?", options: ["Chrome", "Windows", "Excel"], correct: 0, hint: "Chrome для интернета" },
    { type: "truefalse", q: "Linux - это ОС? (да/нет)", correct: "да", hint: "Операционная система" },
    { type: "input", q: "Главная плата компьютера?", correct: "материнская", alternatives: ["материнка"], hint: "К ней всё подключается" }
];

const securityQuestions = [
    { type: "choice", q: "Что такое фишинг?", options: ["Вид рыбалки", "Вид интернет-мошенничества", "Антивирус"], correct: 1, hint: "Выманивание личных данных" },
    { type: "choice", q: "Что такое двухфакторная аутентификация?", options: ["Два пароля", "Два способа подтверждения", "Два устройства"], correct: 1, hint: "Пароль + код из SMS/приложения" },
    { type: "input", q: "Самый надежный пароль - это...", correct: "длинный и сложный", alternatives: ["сложный", "длинный"], hint: "Минимум 12 символов, цифры, буквы, символы" },
    { type: "truefalse", q: "Можно использовать один пароль для всех сайтов? (да/нет)", correct: "нет", hint: "Если один сайт взломают - все аккаунты в опасности" },
    { type: "choice", q: "Что такое VPN?", options: ["Антивирус", "Защищенное соединение", "Браузер"], correct: 1, hint: "Скрывает ваш реальный IP" },
    { type: "input", q: "Расширение вредоносного файла?", correct: ".exe", alternatives: [".scr", ".bat"], hint: "Исполняемые файлы опасны" },
    { type: "choice", q: "Что делать при взломе аккаунта?", options: ["Ничего", "Сменить пароль", "Удалить аккаунт"], correct: 1, hint: "Немедленно сменить пароль!" },
    { type: "truefalse", q: "Публичные Wi-Fi сети безопасны? (да/нет)", correct: "нет", hint: "Данные могут перехватить" },
    { type: "input", q: "Самый популярный пароль в мире?", correct: "123456", alternatives: ["password", "qwerty"], hint: "Никогда его не используйте!" },
    { type: "choice", q: "Что такое SSL-сертификат?", options: ["Шифрование данных", "Антивирус", "Брандмауэр"], correct: 0, hint: "Защищает соединение с сайтом" },
    { type: "input", q: "Как называется программа-шифровальщик?", correct: "вымогатель", alternatives: ["ransomware"], hint: "Требует выкуп за расшифровку" },
    { type: "choice", q: "Что такое брандмауэр?", options: ["Сетевой экран", "Антивирус", "Браузер"], correct: 0, hint: "Фильтрует сетевой трафик" },
    { type: "truefalse", q: "Антивирус нужен даже на Mac? (да/нет)", correct: "да", hint: "Вирусы есть для всех ОС" },
    { type: "input", q: "Что означает HTTPS?", correct: "защищенное соединение", alternatives: ["secure"], hint: "Данные шифруются" },
    { type: "choice", q: "Что такое социальная инженерия?", options: ["Психологическая манипуляция", "Программирование", "Инженерия"], correct: 0, hint: "Обманом получают доступ" }
];

const informaticsDB = {
    "1-4": iqQuestions.slice(0, 15),
    "5-8": iqQuestions.slice(0, 15),
    "9-11": iqQuestions.slice(0, 15),
    "college": iqQuestions.slice(0, 15)
};

function getTestQuestions(level) {
    let questions = [];
    if (level === "security") {
        questions = [...securityQuestions];
    } else if (level === "iq") {
        questions = [...iqQuestions];
    } else {
        questions = [...(informaticsDB[level] || informaticsDB["5-8"])];
    }
    for (let i = questions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [questions[i], questions[j]] = [questions[j], questions[i]];
    }
    return questions.slice(0, 15);
}

// ========== ОСНОВНАЯ ЛОГИКА ==========
function loadTest() {
    if (!loadCurrentUser()) {
        alert("Сначала войдите в аккаунт!");
        window.location.href = "index.html";
        return;
    }
    
    const level = localStorage.getItem("level");
    if (!level) {
        window.location.href = "index.html";
        return;
    }
    
    test = getTestQuestions(level);
    if (!test || test.length === 0) {
        document.getElementById("quiz").innerHTML = "<div class='error'>Ошибка: вопросы не найдены</div>";
        return;
    }
    
    currentTestId = Date.now() + "_" + Math.random().toString(36).substr(2, 8);
    updateProfileDisplay();
    updateHintsDisplay();
    loadCompactRGBSettings();
    render();
}

function updateProgress() {
    const percent = (current / test.length) * 100;
    const progressBar = document.getElementById("progressBar");
    if (progressBar) progressBar.style.width = `${percent}%`;
}

function render() {
    if (current >= test.length) return submit();
    
    const q = test[current];
    updateProgress();
    const level = localStorage.getItem("level");
    const levelDisplay = level === "iq" ? "🧠 IQ ТЕСТ" : level === "security" ? "🔐 Кибербезопасность" : `📚 Уровень: ${level}`;
    
    document.getElementById("title").innerHTML = `
        <div class="user-info">
            <div>👤 ${escapeHtml(currentUser.nickname)}</div>
            <div>${levelDisplay}</div>
            <div>⭐ Вопрос ${current+1}/${test.length}</div>
        </div>
    `;
    
    let html = `<div class="question-card"><h3>${escapeHtml(q.q)}</h3>`;
    const savedAnswer = userAnswers[current];
    
    if (q.type === "choice") {
        html += `<div class="options">`;
        q.options.forEach((o, i) => {
            html += `<div class="option ${savedAnswer === i ? 'selected' : ''}" onclick="selectChoice(${i})">${escapeHtml(o)}</div>`;
        });
        html += `</div>`;
        html += `<div class="nav-question-buttons">`;
        if (current > 0) html += `<button class="btn-secondary" onclick="prevQuestion()">← Назад</button>`;
        html += `<button class="btn-primary" onclick="nextQuestion()">Далее →</button>`;
        html += `</div>`;
    } 
    else if (q.type === "input") {
        html += `
            <div class="input-area">
                <input type="text" id="textAnswer" class="input-field" placeholder="Введите ответ..." value="${escapeHtml(savedAnswer || '')}">
                <div class="nav-question-buttons">
                    ${current > 0 ? '<button class="btn-secondary" onclick="prevQuestion()">← Назад</button>' : ''}
                    <button class="btn-primary" onclick="saveInputAnswer()">Далее →</button>
                </div>
            </div>
        `;
    }
    else if (q.type === "truefalse") {
        html += `
            <div class="options">
                <div class="option ${savedAnswer === 'да' ? 'selected' : ''}" onclick="selectTrueFalse('да')">✅ Да</div>
                <div class="option ${savedAnswer === 'нет' ? 'selected' : ''}" onclick="selectTrueFalse('нет')">❌ Нет</div>
            </div>
            <div class="nav-question-buttons">
                ${current > 0 ? '<button class="btn-secondary" onclick="prevQuestion()">← Назад</button>' : ''}
                <button class="btn-primary" onclick="nextQuestion()">Далее →</button>
            </div>
        `;
    }
    
    html += `</div>`;
    document.getElementById("quiz").innerHTML = html;
    applyCompactRGB();
}

function escapeHtml(str) {
    if (!str) return "";
    return String(str).replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

function selectChoice(index) {
    userAnswers[current] = index;
    document.querySelectorAll('.option').forEach((opt, i) => {
        if (i === index) opt.classList.add('selected');
        else opt.classList.remove('selected');
    });
}

function selectTrueFalse(value) {
    userAnswers[current] = value;
    document.querySelectorAll('.option').forEach(opt => {
        if (opt.textContent.includes(value === 'да' ? 'Да' : 'Нет')) opt.classList.add('selected');
        else opt.classList.remove('selected');
    });
}

function saveInputAnswer() {
    const input = document.getElementById("textAnswer");
    if (input) {
        userAnswers[current] = input.value.trim();
        nextQuestion();
    }
}

function prevQuestion() {
    if (current > 0) { current--; render(); }
}

function nextQuestion() {
    if (userAnswers[current] === undefined || userAnswers[current] === "") {
        alert("Пожалуйста, дайте ответ!");
        return;
    }
    current++;
    render();
}

function checkAnswer(q, userAnswer) {
    if (userAnswer === undefined || userAnswer === "") return false;
    if (q.type === "choice") return userAnswer === q.correct;
    if (q.type === "truefalse") return userAnswer.toLowerCase() === q.correct.toLowerCase();
    if (q.type === "input") {
        const userNorm = userAnswer.toString().toLowerCase().trim().replace(/\s+/g, ' ');
        const correctNorm = q.correct.toString().toLowerCase();
        if (userNorm === correctNorm) return true;
        if (q.alternatives) return q.alternatives.some(alt => alt.toString().toLowerCase().replace(/\s+/g, ' ') === userNorm);
        return false;
    }
    return false;
}

function submit() {
    let score = 0;
    const detailedResults = [];
    const level = localStorage.getItem("level");
    
    for (let i = 0; i < test.length; i++) {
        const q = test[i];
        const userAnswer = userAnswers[i];
        const isCorrect = checkAnswer(q, userAnswer);
        
        let userAnswerText = "", correctAnswerText = "";
        if (q.type === "choice") {
            userAnswerText = userAnswer !== undefined ? q.options[userAnswer] : "Нет ответа";
            correctAnswerText = q.options[q.correct];
        } else if (q.type === "truefalse") {
            userAnswerText = userAnswer || "Нет ответа";
            correctAnswerText = q.correct === "да" ? "Да" : "Нет";
        } else {
            userAnswerText = userAnswer || "Нет ответа";
            correctAnswerText = q.correct;
            if (q.alternatives) correctAnswerText += " (или " + q.alternatives.join(", ") + ")";
        }
        if (isCorrect) score++;
        detailedResults.push({
            questionNumber: i + 1, question: q.q, type: q.type,
            userAnswer: userAnswerText, correctAnswer: correctAnswerText,
            isCorrect: isCorrect, explanation: q.hint || "Правильный ответ указан выше"
        });
    }
    
    const total = test.length;
    const percentage = Math.round((score / total) * 100);
    
    const testResult = {
        id: currentTestId, level: level, score: score, total: total,
        percentage: percentage, date: new Date().toLocaleString(),
        detailedResults: detailedResults, hintsUsed: 3 - hintsRemaining
    };
    
    if (!currentUser.results) currentUser.results = [];
    currentUser.results.push(testResult);
    saveCurrentUserToStorage();
    
    localStorage.setItem("detailedResults", JSON.stringify(detailedResults));
    localStorage.setItem("finalScore", `${score}/${total}`);
    localStorage.setItem("finalPercentage", percentage);
    
    document.getElementById("quiz").innerHTML = "";
    document.getElementById("result").innerHTML = `
        <div class="result-card">
            <h2>🎉 Тест завершен!</h2>
            <div class="score">${score}/${total}</div>
            <div class="percentage">${percentage}%</div>
            <div class="feedback">${getFeedback(percentage)}</div>
            <div class="hints-used">💡 Использовано подсказок: ${3 - hintsRemaining} из 3</div>
            <button onclick="showDetailedResults()" class="btn-primary">📊 Детальный разбор</button>
            <button onclick="window.location.href='results.html'" class="btn-primary">🏆 Таблица лидеров</button>
            <button onclick="goToLevelSelection()" class="btn-primary">🎯 Пройти другой тест</button>
        </div>
    `;
}

function showDetailedResults() {
    const detailedResults = JSON.parse(localStorage.getItem("detailedResults") || "[]");
    const score = localStorage.getItem("finalScore");
    const percentage = localStorage.getItem("finalPercentage");
    
    let html = `<div class="detailed-results"><h2>📝 Детальный разбор</h2><div class="final-score">${score} (${percentage}%)</div>`;
    detailedResults.forEach((result) => {
        html += `
            <div class="result-detail ${result.isCorrect ? 'correct' : 'incorrect'}">
                <div class="question-header"><span>Вопрос ${result.questionNumber}</span><span>${result.isCorrect ? '✅' : '❌'}</span></div>
                <div class="question-text">${escapeHtml(result.question)}</div>
                <div class="answer-section">
                    <div>📝 Ваш ответ: ${escapeHtml(result.userAnswer)}</div>
                    <div>✅ Правильный ответ: ${escapeHtml(result.correctAnswer)}</div>
                    <div>📖 Объяснение: ${escapeHtml(result.explanation)}</div>
                </div>
            </div>
        `;
    });
    html += `<button onclick="goToLevelSelection()" class="btn-primary">🎯 Пройти другой тест</button></div>`;
    document.getElementById("quiz").innerHTML = "";
    document.getElementById("result").innerHTML = html;
}

function getFeedback(percent) {
    if(percent >= 90) return "🏆 Отлично! Вы настоящий эксперт!";
    if(percent >= 70) return "🎉 Хороший результат! Так держать!";
    if(percent >= 50) return "👍 Неплохо, но есть куда расти!";
    return "📚 Попробуйте еще раз!";
}

// Запуск
loadTest();