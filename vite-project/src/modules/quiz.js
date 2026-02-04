// Quiz Module
import { database } from '../firebase/config.js';
import { 
  currentFirebaseUser, currentUserData, 
  DB, currentCategory, currentQ, quiz,
  setCurrentQ, setQuiz, setCurrentUserData
} from '../state/index.js';
import { toast, shuffleArray } from '../utils/helpers.js';
import { showOnly } from '../ui/navigation.js';

/**
 * Start a new quiz game
 */
export function startQuiz() {
  clearInterval(quiz.timer);
  
  const pool = DB[currentCategory] || [];
  console.log('Starting quiz for', currentCategory, 'pool length', pool.length);
  
  if (!pool.length) {
    toast("No questions in this category");
    return;
  }

  setQuiz({
    pool: shuffleArray([...pool]),
    qIndex: 0,
    timer: null,
    timeLeft: 15,
    locked: false,
    hintUsed: false,
    streak: 0,
    lives: 3
  });

  const quizScreen = document.getElementById('quizScreen');
  showOnly(quizScreen);
  nextQuestion();
}

/**
 * Move to next question or end quiz
 */
export function nextQuestion() {
  if (quiz.qIndex >= quiz.pool.length) {
    endQuiz();
    return;
  }

  setCurrentQ(quiz.pool[quiz.qIndex]);
  console.log('Next question', quiz.qIndex, currentQ.q);
  
  quiz.qIndex++;
  quiz.timeLeft = 15;
  quiz.locked = false;
  quiz.hintUsed = false;

  renderQuestion();
  renderHintUI();
  placeHintRow();
  startTimer();
}

/**
 * Render current question
 */
export function renderQuestion() {
  const qText = document.getElementById("questionText");
  const qImg = document.getElementById("questionImage");
  const qImgCont = document.getElementById("questionImageContainer");
  const answers = document.getElementById("answers");
  const livesLabel = document.getElementById("livesLabel");

  if (qText) qText.textContent = currentQ.q || "Question";
  if (livesLabel) livesLabel.textContent = quiz.lives;

  // Отображение сетки актёров (для actors_films)
  if (currentQ.actors && currentQ.actors.length > 0 && qImgCont) {
    qImgCont.classList.remove("hidden");
    qImgCont.innerHTML = `
      <div class="cast-grid">
        ${currentQ.actors.map(actor => `
          <div class="cast-card">
            <img 
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='150'%3E%3Crect fill='%23333' width='100' height='150'/%3E%3Ctext x='50' y='75' font-size='12' fill='%23666' text-anchor='middle' dy='.3em'%3ELoading...%3C/text%3E%3C/svg%3E" 
              data-src="${actor.photo}" 
              alt="${actor.name}" 
              class="cast-photo" 
              loading="lazy"
              onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22150%22%3E%3Crect fill=%22%23222%22 width=%22100%22 height=%22150%22/%3E%3Ctext x=%2250%22 y=%2275%22 font-size=%2211%22 fill=%22%23888%22 text-anchor=%22middle%22 dy=%22.3em%22%3ENo Photo%3C/text%3E%3C/svg%3E'" 
            />
            <div class="cast-name">${actor.name}</div>
            ${actor.character ? `<div class="cast-character">as ${actor.character}</div>` : ''}
          </div>
        `).join('')}
      </div>
    `;
    
    // Lazy load фотографии актёров
    setTimeout(() => {
      const castPhotos = qImgCont.querySelectorAll('.cast-photo');
      castPhotos.forEach(img => {
        if (img.dataset.src) {
          img.src = img.dataset.src;
        }
      });
    }, 100);
  }
  // Одиночное изображение (для actors_photo)
  else if (currentQ.image && qImg && qImgCont) {
    qImg.loading = "lazy";
    qImg.onerror = () => {
      qImg.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22400%22%3E%3Crect fill=%22%23222%22 width=%22300%22 height=%22400%22/%3E%3Ctext x=%22150%22 y=%22200%22 font-size=%2220%22 fill=%22%23888%22 text-anchor=%22middle%22 dy=%22.3em%22%3EImage Not Available%3C/text%3E%3C/svg%3E';
    };
    qImg.src = currentQ.image;
    qImgCont.classList.remove("hidden");
  } else if (qImgCont) {
    qImgCont.classList.add("hidden");
  }

  // Answers
  if (answers) {
    answers.innerHTML = "";
    if (currentQ.options && currentQ.options.length) {
      currentQ.options.forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.className = "ans";
        btn.textContent = opt;
        btn.onclick = () => checkAnswer(i);
        answers.appendChild(btn);
      });
    }
  }
}

/**
 * Start the question timer
 */
export function startTimer() {
  clearInterval(quiz.timer);
  const circle = document.getElementById("timerCircle");

  quiz.timer = setInterval(() => {
    quiz.timeLeft--;
    if (circle) circle.textContent = quiz.timeLeft;

    if (quiz.timeLeft <= 0) {
      clearInterval(quiz.timer);
      wrongAnswer();
    }
  }, 1000);
}

/**
 * Check selected answer
 */
export function checkAnswer(index) {
  if (quiz.locked) return;
  quiz.locked = true;
  clearInterval(quiz.timer);

  const answers = document.getElementById("answers");
  const btns = answers ? Array.from(answers.querySelectorAll("button.ans")) : [];

  if (index === currentQ.correct) {
    if (btns[index]) btns[index].classList.add("correct");
    quiz.streak++;
    updateUserStats(10);
    toast("Correct! +10");

    setTimeout(() => nextQuestion(), 1200);
  } else {
    if (btns[index]) btns[index].classList.add("wrong");
    if (btns[currentQ.correct]) btns[currentQ.correct].classList.add("correct");
    wrongAnswer();
  }
}

/**
 * Handle wrong answer
 */
export function wrongAnswer() {
  quiz.lives--;
  quiz.streak = 0;
  
  const livesLabel = document.getElementById("livesLabel");
  if (livesLabel) livesLabel.textContent = quiz.lives;

  if (quiz.lives <= 0) {
    toast("Game Over!");
    setTimeout(() => endQuiz(), 1500);
  } else {
    toast("Wrong!");
    setTimeout(() => nextQuestion(), 1500);
  }
}

/**
 * End quiz and save results
 */
export async function endQuiz() {
  clearInterval(quiz.timer);
  
  // Update Firebase user stats
  if (currentFirebaseUser && currentUserData) {
    const updates = {
      gamesPlayed: (currentUserData.gamesPlayed || 0) + 1,
      totalScore: (currentUserData.totalScore || 0) + (quiz.streak * 10),
      bestStreak: Math.max(currentUserData.bestStreak || 0, quiz.streak)
    };
    
    await database.ref('users/' + currentFirebaseUser.uid).update(updates);
    
    // Reload user data
    const snapshot = await database.ref('users/' + currentFirebaseUser.uid).once('value');
    setCurrentUserData(snapshot.val());
  }
  
  toast(`Quiz Complete! Score: ${quiz.streak * 10}`);
  
  setTimeout(() => {
    const homeScreen = document.getElementById('homeScreen');
    showOnly(homeScreen);
    renderHome();
  }, 2000);
}

/**
 * Update user stats (called during quiz)
 */
export function updateUserStats(points) {
  // Stats will be saved at end of quiz
}

/**
 * Render hint UI
 */
export function renderHintUI() {
  const hintRow = document.getElementById("hintRow");
  if (!hintRow) return;
  
  // Show/hide hint button based on whether hint was used
  const hintBtn = hintRow.querySelector('.hint-btn');
  if (hintBtn) {
    hintBtn.disabled = quiz.hintUsed;
  }
}

/**
 * Place hint row in quiz screen
 */
export function placeHintRow() {
  const hintRow = document.getElementById("hintRow");
  const quizScreen = document.getElementById("quizScreen");
  
  if (hintRow && quizScreen) {
    // Hint row is already in HTML
  }
}

/**
 * Use hint - eliminates two wrong answers
 */
export function useHint() {
  if (quiz.hintUsed || quiz.locked) return;
  
  quiz.hintUsed = true;
  const answers = document.getElementById("answers");
  const btns = answers ? Array.from(answers.querySelectorAll("button.ans")) : [];
  
  // Find wrong answers to eliminate
  const wrongIndices = [];
  btns.forEach((btn, i) => {
    if (i !== currentQ.correct) {
      wrongIndices.push(i);
    }
  });
  
  // Eliminate 2 wrong answers
  shuffleArray(wrongIndices);
  const toEliminate = wrongIndices.slice(0, 2);
  
  toEliminate.forEach(i => {
    if (btns[i]) {
      btns[i].classList.add('eliminated');
      btns[i].disabled = true;
    }
  });
  
  renderHintUI();
  toast("Two wrong answers eliminated!");
}

/**
 * Render home screen
 */
export function renderHome() {
  // This should render the home screen categories
  console.log('Rendering home screen');
}
