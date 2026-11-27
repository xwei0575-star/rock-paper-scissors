const CHOICES = {
  scissors: {
    emoji: "✌️",
    label: "가위 / 剪刀",
    beats: "paper"
  },
  rock: {
    emoji: "✊",
    label: "바위 / 石头",
    beats: "scissors"
  },
  paper: {
    emoji: "✋",
    label: "보 / 布",
    beats: "rock"
  }
};

const CHOICE_KEYS = Object.keys(CHOICES);

const OUTCOME_TEXT = {
  win: {
    title: "승리 / 胜利 🎉",
    badge: "승리 / 胜利"
  },
  lose: {
    title: "패배 / 失败 😢",
    badge: "패배 / 失败"
  },
  draw: {
    title: "무승부 / 平局 🤝",
    badge: "무승부 / 平局"
  }
};

const DETAIL_MAP = {
  "rock-scissors": "바위가 가위를 이겼어요! / 石头赢了剪刀！",
  "scissors-paper": "가위가 보를 잘랐어요! / 剪刀剪碎了布！",
  "paper-rock": "보가 바위를 감쌌어요! / 布包住了石头！"
};

const elements = {
  playerScore: document.getElementById("player-score"),
  computerScore: document.getElementById("computer-score"),
  drawScore: document.getElementById("draw-score"),
  roundCount: document.getElementById("round-count"),
  playerCard: document.getElementById("player-card"),
  computerCard: document.getElementById("computer-card"),
  playerHand: document.getElementById("player-hand"),
  computerHand: document.getElementById("computer-hand"),
  playerChoiceText: document.getElementById("player-choice-text"),
  computerChoiceText: document.getElementById("computer-choice-text"),
  resultBanner: document.getElementById("result-banner"),
  resultTitle: document.getElementById("result-title"),
  resultDetail: document.getElementById("result-detail"),
  choiceButtons: document.querySelectorAll(".choice-btn"),
  restartBtn: document.getElementById("restart-btn"),
  historyList: document.getElementById("history-list")
};

const state = {
  playerScore: 0,
  computerScore: 0,
  drawScore: 0,
  round: 0,
  roundTimer: null
};

/**
 * Picks a random gesture for the computer.
 */
function getComputerChoice() {
  const index = Math.floor(Math.random() * CHOICE_KEYS.length);
  return CHOICE_KEYS[index];
}

/**
 * Determines the outcome from the player's perspective.
 */
function getRoundOutcome(playerChoice, computerChoice) {
  if (playerChoice === computerChoice) {
    return "draw";
  }
  return CHOICES[playerChoice].beats === computerChoice ? "win" : "lose";
}

/**
 * Returns a bilingual explanation for the round result.
 */
function getOutcomeDetail(playerChoice, computerChoice, outcome) {
  if (outcome === "draw") {
    return "서로 같은 손동작을 냈어요! / 双方出了相同的手势！";
  }
  const winnerChoice = outcome === "win" ? playerChoice : computerChoice;
  const loserChoice = outcome === "win" ? computerChoice : playerChoice;
  return DETAIL_MAP[`${winnerChoice}-${loserChoice}`];
}

/**
 * Triggers a CSS animation class reliably by restarting reflow.
 */
function triggerAnimation(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

/**
 * Renders a gesture emoji inside a stage element.
 */
function setHandDisplay(stageElement, emoji, animateClass) {
  stageElement.innerHTML = `<span class="hand-emoji ${animateClass || ""}">${emoji}</span>`;
}

/**
 * Updates the scoreboard numbers and bumps the changed counter.
 */
function updateScoreboard(outcome) {
  elements.playerScore.textContent = state.playerScore;
  elements.computerScore.textContent = state.computerScore;
  elements.drawScore.textContent = state.drawScore;
  elements.roundCount.textContent = state.round;

  if (outcome === "win") {
    triggerAnimation(elements.playerScore, "score-bump");
  } else if (outcome === "lose") {
    triggerAnimation(elements.computerScore, "score-bump");
  } else if (outcome === "draw") {
    triggerAnimation(elements.drawScore, "score-bump");
  }
}

/**
 * Prepends the completed round result to the history list.
 */
function appendHistory(roundNumber, playerChoice, computerChoice, outcome) {
  const emptyItem = document.getElementById("history-empty");
  if (emptyItem) {
    emptyItem.remove();
  }

  const item = document.createElement("li");
  item.className = "history-item";

  const roundSpan = document.createElement("span");
  roundSpan.className = "history-round";
  roundSpan.textContent = `#${roundNumber}`;

  const matchupSpan = document.createElement("span");
  matchupSpan.className = "history-matchup";
  matchupSpan.textContent = `${CHOICES[playerChoice].emoji} ${CHOICES[playerChoice].label}  vs  ${CHOICES[computerChoice].emoji} ${CHOICES[computerChoice].label}`;

  const badgeSpan = document.createElement("span");
  badgeSpan.className = `history-badge ${outcome}`;
  badgeSpan.textContent = OUTCOME_TEXT[outcome].badge;

  item.append(roundSpan, matchupSpan, badgeSpan);
  elements.historyList.prepend(item);
}

/**
 * Clears win/lose/draw highlight classes from arena cards and banner.
 */
function clearRoundHighlights() {
  elements.playerCard.classList.remove("is-winner", "is-loser", "is-draw");
  elements.computerCard.classList.remove("is-winner", "is-loser", "is-draw");
  elements.resultBanner.classList.remove("win", "lose", "draw");
}

/**
 * Plays a single round with a brief shake animation before revealing results.
 */
function playRound(playerChoice) {
  if (!CHOICES[playerChoice]) {
    return;
  }

  if (state.roundTimer !== null) {
    clearTimeout(state.roundTimer);
    state.roundTimer = null;
  }

  clearRoundHighlights();
  setHandDisplay(elements.playerHand, "✊", "is-shaking");
  setHandDisplay(elements.computerHand, "✊", "is-shaking");
  elements.playerChoiceText.textContent = "가위, 바위, 보! / 剪刀、石头、布！";
  elements.computerChoiceText.textContent = "생각 중... / 思考中...";
  elements.resultTitle.textContent = "대결 중... / 对决中...";
  elements.resultDetail.textContent = "과연 이번 라운드의 승자는? / 这一轮谁会获胜呢？";

  state.roundTimer = setTimeout(() => {
    state.roundTimer = null;

    const computerChoice = getComputerChoice();
    const outcome = getRoundOutcome(playerChoice, computerChoice);

    state.round += 1;
    if (outcome === "win") {
      state.playerScore += 1;
      elements.playerCard.classList.add("is-winner");
      elements.computerCard.classList.add("is-loser");
    } else if (outcome === "lose") {
      state.computerScore += 1;
      elements.computerCard.classList.add("is-winner");
      elements.playerCard.classList.add("is-loser");
    } else {
      state.drawScore += 1;
      elements.playerCard.classList.add("is-draw");
      elements.computerCard.classList.add("is-draw");
    }

    setHandDisplay(elements.playerHand, CHOICES[playerChoice].emoji, "is-popping");
    setHandDisplay(elements.computerHand, CHOICES[computerChoice].emoji, "is-popping");
    elements.playerChoiceText.textContent = CHOICES[playerChoice].label;
    elements.computerChoiceText.textContent = CHOICES[computerChoice].label;

    elements.resultBanner.classList.add(outcome);
    elements.resultTitle.textContent = OUTCOME_TEXT[outcome].title;
    elements.resultDetail.textContent = getOutcomeDetail(playerChoice, computerChoice, outcome);

    updateScoreboard(outcome);
    appendHistory(state.round, playerChoice, computerChoice, outcome);
  }, 340);
}

/**
 * Resets all scores, arena state, and round history.
 */
function resetGame() {
  if (state.roundTimer !== null) {
    clearTimeout(state.roundTimer);
    state.roundTimer = null;
  }

  state.playerScore = 0;
  state.computerScore = 0;
  state.drawScore = 0;
  state.round = 0;

  clearRoundHighlights();
  setHandDisplay(elements.playerHand, "❔", "is-popping");
  setHandDisplay(elements.computerHand, "❔", "is-popping");
  elements.playerChoiceText.textContent = "선택 대기 / 等待选择";
  elements.computerChoiceText.textContent = "선택 대기 / 等待选择";
  elements.resultTitle.textContent = "게임을 시작해 보세요! / 开始游戏吧！";
  elements.resultDetail.textContent = "아래 버튼을 눌러 손동작을 선택하세요 / 请点击下方按钮选择出拳";

  updateScoreboard(null);
  elements.historyList.innerHTML = '<li class="history-empty" id="history-empty">아직 게임 기록이 없습니다 / 暂无游戏记录</li>';
}

elements.choiceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    playRound(button.dataset.choice);
  });
});

elements.restartBtn.addEventListener("click", resetGame);
