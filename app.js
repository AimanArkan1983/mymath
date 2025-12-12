// ====== تعريف المتغيرات وحالة اللعبة ======
const MAX_VALUE = 19;
const QUESTIONS_COUNT = 10;
const QUESTION_TIME_LIMIT = 3; // 3 ثوانٍ

let currentQuestion = 0;
let score = 0;
let totalTimeElapsed = 0;
let gameStartTime;
let questionTimerInterval;

// عناصر الواجهة (DOM Elements)
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const resultsScreen = document.getElementById('results-screen');

const startButton = document.getElementById('start-button');
const restartButton = document.getElementById('restart-button');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const questionCounter = document.getElementById('question-counter');
const timerBar = document.getElementById('timer-bar');
const timeTakenMessage = document.getElementById('time-taken-message');
const scoreSummary = document.getElementById('score-summary');
const feedbackMessage = document.getElementById('feedback-message');

// ====== الدوال الأساسية للعبة ======

// 1. دالة توليد الأرقام العشوائية
function getRandomInt(max) {
    return Math.floor(Math.random() * (max + 1));
}

/**
 * 2. توليد مسألة رياضية عشوائية (جمع أو طرح) ضمن النطاق [0, 19]
 */
function generateQuestion() {
    const operation = Math.random() < 0.5 ? '+' : '-';
    let a, b, answer;

    if (operation === '+') {
        // الجمع: ensure a + b <= 19
        a = getRandomInt(MAX_VALUE);
        b = getRandomInt(MAX_VALUE - a); // يضمن أن النتيجة لا تتجاوز 19
        answer = a + b;
    } else {
        // الطرح: ensure a >= b
        let maxLimit = MAX_VALUE;
        a = getRandomInt(maxLimit);
        b = getRandomInt(a); // يضمن أن النتيجة غير سالبة
        answer = a - b;
    }

    const question = `${a} ${operation} ${b}`;
    return { question: question, answer: answer };
}

/**
 * 3. توليد الخيارات (النتيجة الصحيحة وخيارين خاطئين)
 */
function generateOptions(correctAnswer) {
    const options = [correctAnswer];
    const range = 5; // نطاق توليد الخيارات الخاطئة

    while (options.length < 3) {
        // نولد خياراً خاطئاً قريباً من الإجابة الصحيحة
        let offset = getRandomInt(range) + 1; // يضمن أن الفرق ليس صفراً
        if (Math.random() < 0.5) {
            offset *= -1;
        }

        let falseOption = correctAnswer + offset;

        // التحقق من النطاق (0-19) وعدم التكرار
        if (falseOption >= 0 && falseOption <= MAX_VALUE && !options.includes(falseOption)) {
            options.push(falseOption);
        }
    }

    // خلط ترتيب الخيارات
    options.sort(() => Math.random() - 0.5);
    return options;
}

/**
 * 4. بدء المؤقت لكل مسألة
 */
function startQuestionTimer() {
    let timeLeft = QUESTION_TIME_LIMIT;
    
    // إعادة تعيين الشريط إلى 100%
    timerBar.style.width = '100%';
    timerBar.style.transition = `width ${QUESTION_TIME_LIMIT}s linear`;
    
    // تشغيل الانتقال مباشرة
    requestAnimationFrame(() => {
        timerBar.style.width = '0%';
    });

    questionTimerInterval = setTimeout(() => {
        // انتهى الوقت دون إجابة
        handleAnswer(null); 
    }, QUESTION_TIME_LIMIT * 1000);
}

/**
 * 5. عرض المسألة الجديدة
 */
function displayQuestion() {
    currentQuestion++;
    questionCounter.textContent = `${currentQuestion}/${QUESTIONS_COUNT}`;
    optionsContainer.innerHTML = '';
    feedbackMessage.textContent = '';
    
    const { question, answer } = generateQuestion();
    questionText.textContent = `${question} = ?`;
    
    const options = generateOptions(answer);
    
    options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'option-button';
        button.textContent = option;
        button.setAttribute('data-answer', answer); // نحفظ الإجابة الصحيحة في كل زر
        button.setAttribute('data-value', option);
        button.addEventListener('click', () => handleAnswer(option));
        optionsContainer.appendChild(button);
    });

    startQuestionTimer();
}

/**
 * 6. معالجة إجابة المستخدم
 */
function handleAnswer(selectedValue) {
    clearTimeout(questionTimerInterval); // إيقاف المؤقت فوراً
    
    // جلب الإجابة الصحيحة من أول زر خيار (لتجنب البحث في DOM)
    const correctAnswer = parseInt(optionsContainer.querySelector('.option-button').getAttribute('data-answer'));
    const selectedAnswer = parseInt(selectedValue);

    // تعطيل جميع الأزرار لتجنب النقر المزدوج
    const optionButtons = document.querySelectorAll('.option-button');
    optionButtons.forEach(btn => btn.disabled = true);

    if (selectedAnswer === correctAnswer) {
        score++;
        feedbackMessage.textContent = 'صحيح! ✅';
        // إضافة اللون الأخضر للزر الصحيح
        optionButtons.forEach(btn => {
            if (parseInt(btn.getAttribute('data-value')) === correctAnswer) {
                btn.classList.add('correct');
            }
        });
    } else {
        feedbackMessage.textContent = selectedValue === null ? 'انتهى الوقت! ⏱️' : 'خاطئ! ❌';
        // إضافة اللون الأحمر للزر الخاطئ الذي تم اختياره
        optionButtons.forEach(btn => {
            if (parseInt(btn.getAttribute('data-value')) === selectedAnswer) {
                btn.classList.add('incorrect');
            }
            // إظهار الإجابة الصحيحة باللون الأخضر
            if (parseInt(btn.getAttribute('data-value')) === correctAnswer) {
                btn.classList.add('correct');
            }
        });
    }

    // بعد فترة وجيزة، ننتقل للمسألة التالية أو شاشة النتائج
    setTimeout(() => {
        if (currentQuestion < QUESTIONS_COUNT) {
            displayQuestion();
        } else {
            showResults();
        }
    }, 1200); // إظهار التغذية الراجعة لمدة 1.2 ثانية
}

/**
 * 7. عرض شاشة النتائج النهائية
 */
function showResults() {
    const totalTimeEnd = Date.now();
    totalTimeElapsed = (totalTimeEnd - gameStartTime) / 1000; // بالثواني
    
    // إخفاء شاشة اللعب وعرض شاشة النتائج
    gameScreen.classList.remove('active');
    resultsScreen.classList.add('active');

    // عرض النتائج
    timeTakenMessage.innerHTML = `لقد أنهيت التحدي في <strong>${totalTimeElapsed.toFixed(2)} ثانية</strong>.`;
    scoreSummary.textContent = `أحرزت ${score} إجابة صحيحة من أصل ${QUESTIONS_COUNT}.`;

    // تهيئة اللعبة لبداية جديدة
    currentQuestion = 0;
    score = 0;
}

/**
 * 8. بدء اللعبة
 */
function startGame() {
    // إعادة تعيين الشريط الزمني للتحدي القادم
    timerBar.style.transition = 'none';
    timerBar.style.width = '100%';
    
    // إخفاء شاشات البداية والنتائج
    startScreen.classList.remove('active');
    resultsScreen.classList.remove('active');
    
    // إظهار شاشة اللعب
    gameScreen.classList.add('active');
    
    // تسجيل وقت بداية اللعبة الكلي
    gameStartTime = Date.now();
    
    displayQuestion();
}

// ====== ربط الأحداث (Event Listeners) ======

startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', startGame);

// ====== منطق PWA (التسجيل) ======
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => {
                console.log('Service Worker registered:', registration);
            })
            .catch(error => {
                console.error('Service Worker registration failed:', error);
            });
    });
}