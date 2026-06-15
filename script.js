const STORAGE_KEY = "flashcardQuizApp.cards";

const defaultCards = [
  {
    question: "What does HTML stand for?",
    answer: "HyperText Markup Language",
  },
  {
    question: "What does CSS control in a webpage?",
    answer: "The presentation, layout, and visual styling.",
  },
  {
    question: "What is Local Storage used for?",
    answer: "Saving data in the browser so it persists after refresh.",
  },
];

const state = {
  cards: loadCards(),
  currentIndex: 0,
  showAnswer: false,
  editingIndex: null,
};

const cardCounter = document.getElementById("cardCounter");
const questionText = document.getElementById("questionText");
const answerText = document.getElementById("answerText");
const flashcardDeck = document.getElementById("flashcardDeck");
const flashcardScene = document.querySelector(".flashcard-scene");
const showAnswerBtn = document.getElementById("showAnswerBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const editBtn = document.getElementById("editBtn");
const deleteBtn = document.getElementById("deleteBtn");
const flashcardForm = document.getElementById("flashcardForm");
const formTitle = document.getElementById("formTitle");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const questionInput = document.getElementById("questionInput");
const answerInput = document.getElementById("answerInput");
const formMessage = document.getElementById("formMessage");
const saveBtn = document.getElementById("saveBtn");

function loadCards() {
  try {
    const savedCards = localStorage.getItem(STORAGE_KEY);

    if (!savedCards) {
      return [...defaultCards];
    }

    const parsed = JSON.parse(savedCards);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...defaultCards];
  } catch {
    return [...defaultCards];
  }
}

function saveCards() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cards));
  } catch {
    // Local Storage can be unavailable in some file:// or private browsing contexts.
  }
}

function clampIndex() {
  if (state.cards.length === 0) {
    state.currentIndex = 0;
    return;
  }

  if (state.currentIndex < 0) {
    state.currentIndex = state.cards.length - 1;
  }

  if (state.currentIndex >= state.cards.length) {
    state.currentIndex = 0;
  }
}

function getCurrentCard() {
  return state.cards[state.currentIndex] ?? null;
}

function setMessage(message, isError = true) {
  formMessage.textContent = message;
  formMessage.style.color = isError ? "#ffd166" : "#8df2ba";
}

function clearMessage() {
  formMessage.textContent = "";
}

function resetForm() {
  flashcardForm.reset();
  state.editingIndex = null;
  formTitle.textContent = "Add a flashcard";
  saveBtn.textContent = "Add Flashcard";
  cancelEditBtn.classList.add("hidden");
}

function enterEditMode(index) {
  const card = state.cards[index];

  if (!card) {
    return;
  }

  state.editingIndex = index;
  questionInput.value = card.question;
  answerInput.value = card.answer;
  formTitle.textContent = "Edit flashcard";
  saveBtn.textContent = "Update Flashcard";
  cancelEditBtn.classList.remove("hidden");
  clearMessage();
  questionInput.focus();
}

function renderCard() {
  clampIndex();

  if (state.cards.length === 0) {
    cardCounter.textContent = "Card 0 of 0";
    questionText.textContent = "No flashcards yet. Add one below to begin.";
    answerText.textContent = "";
    flashcardDeck.classList.remove("is-flipped");
    flashcardScene.classList.remove("is-revealed");
    showAnswerBtn.textContent = "Show Answer";
    showAnswerBtn.setAttribute("aria-pressed", "false");
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    editBtn.disabled = true;
    deleteBtn.disabled = true;
    return;
  }

  const currentCard = getCurrentCard();
  const cardNumber = state.currentIndex + 1;

  cardCounter.textContent = `Card ${cardNumber} of ${state.cards.length}`;
  questionText.textContent = currentCard.question;
  answerText.textContent = currentCard.answer;
  flashcardDeck.classList.toggle("is-flipped", state.showAnswer);
  flashcardScene.classList.toggle("is-revealed", state.showAnswer);
  showAnswerBtn.textContent = state.showAnswer ? "Hide Answer" : "Show Answer";
  showAnswerBtn.setAttribute("aria-pressed", String(state.showAnswer));
  prevBtn.disabled = state.cards.length <= 1;
  nextBtn.disabled = state.cards.length <= 1;
  editBtn.disabled = false;
  deleteBtn.disabled = false;
}

function setCurrentIndex(newIndex) {
  if (state.cards.length === 0) {
    state.currentIndex = 0;
    state.showAnswer = false;
    renderCard();
    return;
  }

  state.currentIndex = (newIndex + state.cards.length) % state.cards.length;
  state.showAnswer = false;
  renderCard();
}

showAnswerBtn.addEventListener("click", () => {
  if (state.cards.length === 0) {
    return;
  }

  state.showAnswer = !state.showAnswer;
  renderCard();
});

prevBtn.addEventListener("click", () => {
  setCurrentIndex(state.currentIndex - 1);
});

nextBtn.addEventListener("click", () => {
  setCurrentIndex(state.currentIndex + 1);
});

editBtn.addEventListener("click", () => {
  if (state.cards.length === 0) {
    return;
  }

  enterEditMode(state.currentIndex);
});

deleteBtn.addEventListener("click", () => {
  if (state.cards.length === 0) {
    return;
  }

  const currentCard = getCurrentCard();
  const isConfirmed = window.confirm(`Delete this flashcard?\n\n${currentCard.question}`);

  if (!isConfirmed) {
    return;
  }

  state.cards.splice(state.currentIndex, 1);
  saveCards();
  state.showAnswer = false;
  state.editingIndex = null;
  resetForm();

  if (state.currentIndex >= state.cards.length) {
    state.currentIndex = Math.max(0, state.cards.length - 1);
  }

  renderCard();
  setMessage("Flashcard deleted.", false);
});

cancelEditBtn.addEventListener("click", () => {
  resetForm();
  clearMessage();
});

flashcardForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const question = questionInput.value.trim();
  const answer = answerInput.value.trim();

  if (!question || !answer) {
    setMessage("Please enter both a question and an answer.");
    return;
  }

  if (state.editingIndex === null) {
    state.cards.push({ question, answer });
    state.currentIndex = state.cards.length - 1;
    setMessage("Flashcard added successfully.", false);
  } else {
    state.cards[state.editingIndex] = { question, answer };
    state.currentIndex = state.editingIndex;
    setMessage("Flashcard updated successfully.", false);
  }

  saveCards();
  state.showAnswer = false;
  resetForm();
  renderCard();
  flashcardForm.reset();
});

window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY) {
    return;
  }

  state.cards = loadCards();
  state.currentIndex = Math.min(state.currentIndex, Math.max(0, state.cards.length - 1));
  state.showAnswer = false;
  state.editingIndex = null;
  resetForm();
  renderCard();
});

renderCard();