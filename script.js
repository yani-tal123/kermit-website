// --- p5.js Instance Mode ---
const sketch = (p) => {
  let isToggled = false; // Tracks if the background has been flipped

  p.setup = function() {
    p.noCanvas(); 
    createBoard(); 
  };

  // p.mousePressed triggers once every time the mouse is clicked
  p.mousePressed = function() {
    isToggled = !isToggled; // Switch state
    
    if (isToggled) {
      document.body.classList.add('pressed');
    } else {
      document.body.classList.remove('pressed');
    }
  };
};

new p5(sketch, document.body);

// --- Memory Game Logic ---
const board = document.getElementById('game-board');
const matchSound = document.getElementById('match-sound');
const gameText = document.getElementById('game-text');
const timerDisplay = document.getElementById('timer');
const resetBtn = document.getElementById('reset-btn');

const uniqueImages = [
  '1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg', 
  '6.jpg', '7.jpg', '8.jpg', 'pikachu.jpg'
];

let gameCards = [...uniqueImages, ...uniqueImages].sort(() => 0.5 - Math.random());
let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let matchedPairs = 0;
let timerInterval = null;
let secondsElapsed = 0;

function startTimer() {
  timerInterval = setInterval(() => {
    secondsElapsed++;
    const mins = Math.floor(secondsElapsed / 60).toString().padStart(2, '0');
    const secs = (secondsElapsed % 60).toString().padStart(2, '0');
    timerDisplay.innerText = `${mins}:${secs}`;
  }, 1000);
}

function createBoard() {
  gameCards.forEach(image => {
    const cardContainer = document.createElement('div');
    cardContainer.classList.add('container');
    cardContainer.dataset.meme = image;
    
    cardContainer.innerHTML = `
      <div class="card">
        <div class="front"></div>
        <div class="back">
          <img class="kermit-image" src="images/${image}" alt="meme">
        </div>
      </div>
    `;
    
    cardContainer.addEventListener('click', flipCard);
    board.appendChild(cardContainer);
  });
}

function flipCard() {
  if (lockBoard || this === firstCard) return;
  if (!timerInterval) startTimer();

  this.classList.add('is-flipped');

  if (!hasFlippedCard) {
    hasFlippedCard = true;
    firstCard = this;
    return;
  }

  secondCard = this;
  checkForMatch();
}

function checkForMatch() {
  const isMatch = firstCard.dataset.meme === secondCard.dataset.meme;
  isMatch ? disableCards() : unflipCards();
}

function disableCards() {
  matchSound.currentTime = 0;
  matchSound.play();

  firstCard.removeEventListener('click', flipCard);
  secondCard.removeEventListener('click', flipCard);

  matchedPairs++;

  setTimeout(() => {
    firstCard.classList.add('is-hidden');
    secondCard.classList.add('is-hidden');
    
    if (matchedPairs === uniqueImages.length) {
      victory();
    }
    
    resetBoard();
  }, 600);
}

function victory() {
  clearInterval(timerInterval);

  gameText.innerText = "YOUR FINAL TIME";
  gameText.classList.add('won');
  timerDisplay.classList.add('won');
  
  resetBtn.classList.add('won');
  resetBtn.addEventListener('click', () => {
    location.reload();
  });

  matchSound.currentTime = 0;
  matchSound.play();
}

function unflipCards() {
  lockBoard = true;
  setTimeout(() => {
    firstCard.classList.remove('is-flipped');
    secondCard.classList.remove('is-flipped');
    resetBoard();
  }, 1000);
}

function resetBoard() {
  [hasFlippedCard, lockBoard] = [false, false];
  [firstCard, secondCard] = [null, null];
}