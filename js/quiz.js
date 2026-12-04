
// ==========================================
// QUIZMASTER - QUIZ ENGINE
// ==========================================

// Current quiz information
let currentCategory = "";
let currentLevel = "";
let quizQuestions = [];
let currentQuestionIndex = 0;
let currentScore = 0;
let correctAnswers = 0;
let lastQuizResult = null;
let questionAnswered = false;

const TOTAL_QUESTIONS = 15;
const POINTS_PER_QUESTION = 10;


// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Shuffle an array randomly
function shuffleArray(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] = [
            shuffled[j],
            shuffled[i]
        ];
    }

    return shuffled;
}


// Get the current user's quiz history
function getUserQuizHistory() {
    const username = localStorage.getItem("quizCurrentUser");

    if (!username) {
        return [];
    }

    const history = localStorage.getItem(`quizHistory_${username}`);

    return history ? JSON.parse(history) : [];
}


// ==========================================
// START QUIZ
// ==========================================

async function startQuiz(category, level) {
    currentCategory = category;
    currentLevel = level;

    currentQuestionIndex = 0;
    currentScore = 0;
    correctAnswers = 0;
    lastQuizResult = null;

    const quizSection = document.getElementById("quiz-section");

    // Hide other pages
    document.getElementById("dashboard-page").classList.add("hidden");
    document.getElementById("category-page").classList.add("hidden");
    document.getElementById("results-section").classList.add("hidden");

    quizSection.classList.remove("hidden");

    // Update quiz heading
    document.getElementById("quiz-level-label").textContent =
        `${category.replaceAll("-", " ")} - ${level}`;

    document.getElementById("quiz-score").textContent = "Score: 0";

    document.getElementById("answer-feedback").textContent = "";

    document.getElementById("next-question").disabled = true;
    document.getElementById("next-question").textContent = "Next Question →";

    document.getElementById("progress-bar").style.width = "0%";

    // Show loading message
    document.getElementById("question-text").textContent =
        "Loading your questions...";

    document.getElementById("answer-options").innerHTML = "";

    try {
        // Load the selected category's JSON file
        const response = await fetch(`data/${category}.json`);

        if (!response.ok) {
            throw new Error("Could not load the question file.");
        }

        const allQuestions = await response.json();

        // Filter questions according to difficulty
        const filteredQuestions = allQuestions.filter(question =>
            question.difficulty.toLowerCase() === level.toLowerCase()
        );

        if (filteredQuestions.length < TOTAL_QUESTIONS) {
            throw new Error(
                `Only ${filteredQuestions.length} questions are available. We need at least 15.`
            );
        }

        // Randomly select 15 questions
        quizQuestions = shuffleArray(filteredQuestions)
            .slice(0, TOTAL_QUESTIONS);

        // Prepare questions and shuffle options
        quizQuestions = quizQuestions.map(question => {
            const correctOption = question.options[question.answer];

            const shuffledOptions = shuffleArray(
                question.options.map((option, index) => ({
                    text: option,
                    isCorrect: index === question.answer
                }))
            );

            return {
                question: question.question,
                options: shuffledOptions,
                correctAnswer: correctOption
            };
        });

        // Start the first question
        displayQuestion();

    } catch (error) {
        console.error("Quiz error:", error);

        alert(
            "Unable to start the quiz.\n\n" +
            error.message +
            "\n\nPlease check your JSON file and Live Server."
        );

        if (typeof showCategoryPage === "function") {
            showCategoryPage(category);
        } else {
            document.getElementById("quiz-section").classList.add("hidden");
            document.getElementById("dashboard-page").classList.remove("hidden");
        }
    }
}


// ==========================================
// DISPLAY QUESTION
// ==========================================

function displayQuestion() {
    questionAnswered = false;

    const question = quizQuestions[currentQuestionIndex];

    const questionText = document.getElementById("question-text");
    const answerOptions = document.getElementById("answer-options");
    const questionCounter = document.getElementById("question-counter");
    const progressBar = document.getElementById("progress-bar");
    const nextButton = document.getElementById("next-question");
    const feedback = document.getElementById("answer-feedback");

    // Question number
    questionCounter.textContent =
        `Question ${currentQuestionIndex + 1} of ${TOTAL_QUESTIONS}`;

    // Progress bar
    const progress = (
        currentQuestionIndex / TOTAL_QUESTIONS
    ) * 100;

    progressBar.style.width = `${progress}%`;

    // Question text
    questionText.textContent = question.question;

    // Clear old answers and feedback
    answerOptions.innerHTML = "";
    feedback.textContent = "";
    feedback.className = "";

    nextButton.disabled = true;
    nextButton.textContent =
        currentQuestionIndex === TOTAL_QUESTIONS - 1
            ? "View Results →"
            : "Next Question →";

    // Create answer buttons
    question.options.forEach((option, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "answer-option";
        button.textContent = option.text;

        button.addEventListener("click", () => {
            selectAnswer(button, option);
        });

        answerOptions.appendChild(button);
    });
}


// ==========================================
// SELECT ANSWER
// ==========================================

function selectAnswer(selectedButton, selectedOption) {
    if (questionAnswered) {
        return;
    }

    questionAnswered = true;

    const answerButtons = document.querySelectorAll(".answer-option");
    const feedback = document.getElementById("answer-feedback");

    const isCorrect = selectedOption.isCorrect;

    // Check answer and update score
    if (isCorrect) {
        currentScore += POINTS_PER_QUESTION;
        correctAnswers++;

        feedback.textContent = "Correct! +10 points";
        feedback.className = "answer-feedback correct-feedback";

        selectedButton.classList.add("correct");

    } else {
        feedback.textContent = "Incorrect! The correct answer is highlighted.";
        feedback.className = "answer-feedback wrong-feedback";

        selectedButton.classList.add("wrong");
    }

    // Highlight the correct answer
    answerButtons.forEach(button => {
        const option = quizQuestions[currentQuestionIndex]
            .options.find(item => item.text === button.textContent);

        if (option && option.isCorrect) {
            button.classList.add("correct");
        }

        button.disabled = true;
    });

    // Update score display
    document.getElementById("quiz-score").textContent =
        `Score: ${currentScore}`;

    // Enable next button
    document.getElementById("next-question").disabled = false;
}


// ==========================================
// NEXT QUESTION
// ==========================================

document.getElementById("next-question").addEventListener("click", () => {
    if (!questionAnswered) {
        return;
    }

    currentQuestionIndex++;

    if (currentQuestionIndex < TOTAL_QUESTIONS) {
        displayQuestion();
    } else {
        finishQuiz();
    }
});


// ==========================================
// FINISH QUIZ AND SAVE RESULT
// ==========================================

function finishQuiz() {
    const username = localStorage.getItem("quizCurrentUser");

    if (!username) {
        alert("Your session has expired. Please log in again.");
        return;
    }

    const result = {
        category: currentCategory,
        level: currentLevel,
        score: currentScore,
        correctAnswers: correctAnswers,
        totalQuestions: TOTAL_QUESTIONS,
        date: new Date().toISOString()
    };

    // Save result for this user
    const history = getUserQuizHistory();

    history.push(result);

    localStorage.setItem(
        `quizHistory_${username}`,
        JSON.stringify(history)
    );

    lastQuizResult = result;

    // Show results page
    displayResults(result);
}


// ==========================================
// DISPLAY RESULTS
// ==========================================

function displayResults(result) {
    document.getElementById("quiz-section").classList.add("hidden");
    document.getElementById("dashboard-page").classList.add("hidden");
    document.getElementById("category-page").classList.add("hidden");

    document.getElementById("results-section").classList.remove("hidden");

    const categoryName = result.category
        .replaceAll("-", " ")
        .replace(/\b\w/g, letter => letter.toUpperCase());

    const levelName = result.level.toUpperCase();

    document.getElementById("result-category").textContent =
        `${categoryName} - ${levelName}`;

    document.getElementById("final-score").textContent =
        result.score;

    document.getElementById("result-details").textContent =
        `You answered ${result.correctAnswers} out of ${result.totalQuestions} questions correctly.`;

    // Result message
    let message = "";

    if (result.score >= 130) {
        message = "Outstanding! You're a QuizMaster champion!";
    } else if (result.score >= 100) {
        message = "Excellent work! You have great knowledge!";
    } else if (result.score >= 70) {
        message = "Good job! Keep improving!";
    } else if (result.score >= 40) {
        message = "Nice effort! Practice makes perfect!";
    } else {
        message = "Keep learning! You can do better next time!";
    }

    document.getElementById("result-message").textContent = message;
}


// ==========================================
// QUIT QUIZ
// ==========================================

document.getElementById("quit-quiz").addEventListener("click", () => {
    const shouldQuit = confirm(
        "Are you sure you want to quit this quiz? Your current attempt will not be saved."
    );

    if (!shouldQuit) {
        return;
    }

    if (typeof showCategoryPage === "function") {
        showCategoryPage(currentCategory);
    } else {
        document.getElementById("quiz-section").classList.add("hidden");
        document.getElementById("dashboard-page").classList.remove("hidden");
    }
});
