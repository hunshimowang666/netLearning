const canvas = document.querySelector("#gridCanvas");
const ctx = canvas.getContext("2d");

const alphaInput = document.querySelector("#alpha");
const gammaInput = document.querySelector("#gamma");
const epsilonInput = document.querySelector("#epsilon");
const alphaOut = document.querySelector("#alphaOut");
const gammaOut = document.querySelector("#gammaOut");
const epsilonOut = document.querySelector("#epsilonOut");

const episodeValue = document.querySelector("#episodeValue");
const rewardValue = document.querySelector("#rewardValue");
const stepValue = document.querySelector("#stepValue");
const stateText = document.querySelector("#stateText");
const actionText = document.querySelector("#actionText");
const instantRewardText = document.querySelector("#instantRewardText");
const policyText = document.querySelector("#policyText");

const stepBtn = document.querySelector("#stepBtn");
const runBtn = document.querySelector("#runBtn");
const resetBtn = document.querySelector("#resetBtn");

const size = 5;
const actions = [
  { key: "上", dx: 0, dy: -1 },
  { key: "右", dx: 1, dy: 0 },
  { key: "下", dx: 0, dy: 1 },
  { key: "左", dx: -1, dy: 0 },
];
const traps = new Set(["1,2", "3,1", "3,3"]);
const goal = { x: 4, y: 4 };

let qTable;
let agent;
let episode;
let totalReward;
let steps;
let lastAction = "等待";
let lastReward = 0;
let lastPolicy = "探索/利用";
let timer = null;

function stateKey(pos) {
  return `${pos.x},${pos.y}`;
}

function makeQTable() {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => Object.fromEntries(actions.map((action) => [action.key, 0]))),
  );
}

function resetEpisode() {
  agent = { x: 0, y: 0 };
  totalReward = 0;
  steps = 0;
  lastAction = "等待";
  lastReward = 0;
  lastPolicy = "探索/利用";
}

function resetAll() {
  qTable = makeQTable();
  episode = 1;
  resetEpisode();
  stopRun();
  render();
}

function bestAction(pos) {
  const values = qTable[pos.y][pos.x];
  return actions.reduce((best, action) => (values[action.key] > values[best.key] ? action : best), actions[0]);
}

function maxQ(pos) {
  return Math.max(...Object.values(qTable[pos.y][pos.x]));
}

function move(pos, action) {
  const x = Math.max(0, Math.min(size - 1, pos.x + action.dx));
  const y = Math.max(0, Math.min(size - 1, pos.y + action.dy));
  return { x, y };
}

function rewardFor(pos) {
  if (pos.x === goal.x && pos.y === goal.y) return 12;
  if (traps.has(stateKey(pos))) return -7;
  return -1;
}

function stepLearning() {
  const alpha = Number(alphaInput.value);
  const gamma = Number(gammaInput.value);
  const epsilon = Number(epsilonInput.value);
  const exploring = Math.random() < epsilon;
  const action = exploring ? actions[Math.floor(Math.random() * actions.length)] : bestAction(agent);
  const next = move(agent, action);
  const reward = rewardFor(next);
  const oldValue = qTable[agent.y][agent.x][action.key];
  const target = reward + gamma * maxQ(next);

  qTable[agent.y][agent.x][action.key] = oldValue + alpha * (target - oldValue);
  agent = next;
  totalReward += reward;
  steps += 1;
  lastAction = action.key;
  lastReward = reward;
  lastPolicy = exploring ? "探索" : "利用";

  if ((agent.x === goal.x && agent.y === goal.y) || steps >= 40) {
    episode += 1;
    resetEpisode();
  }

  render();
}

function stopRun() {
  if (timer) {
    clearInterval(timer);
    timer = null;
    runBtn.querySelector("span").textContent = "⏵";
    runBtn.setAttribute("title", "自动运行");
    runBtn.setAttribute("aria-label", "自动运行");
  }
}

function toggleRun() {
  if (timer) {
    stopRun();
    return;
  }
  timer = setInterval(stepLearning, 300);
  runBtn.querySelector("span").textContent = "⏸";
  runBtn.setAttribute("title", "暂停");
  runBtn.setAttribute("aria-label", "暂停");
}

function drawArrow(cx, cy, direction, strength, cell) {
  if (strength <= 0.05) return;
  const length = Math.min(cell * 0.28, cell * (0.08 + strength * 0.2));
  const angle = { 上: -Math.PI / 2, 右: 0, 下: Math.PI / 2, 左: Math.PI }[direction];
  const x2 = cx + Math.cos(angle) * length;
  const y2 = cy + Math.sin(angle) * length;

  ctx.save();
  ctx.strokeStyle = "rgba(50, 107, 154, 0.72)";
  ctx.fillStyle = "rgba(50, 107, 154, 0.72)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.translate(x2, y2);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-8, -5);
  ctx.lineTo(-8, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function render() {
  const cell = canvas.width / size;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const key = `${x},${y}`;
      const px = x * cell;
      const py = y * cell;
      const isGoal = x === goal.x && y === goal.y;
      const isTrap = traps.has(key);
      const values = qTable[y][x];
      const best = bestAction({ x, y });
      const normalized = Math.min(1, Math.max(0, (values[best.key] + 8) / 20));

      ctx.fillStyle = isGoal ? "#d9efe1" : isTrap ? "#fae2dc" : `rgba(47, 125, 92, ${0.06 + normalized * 0.22})`;
      ctx.fillRect(px, py, cell, cell);
      ctx.strokeStyle = "#d8ded8";
      ctx.lineWidth = 2;
      ctx.strokeRect(px, py, cell, cell);

      ctx.fillStyle = "#66716b";
      ctx.font = "600 15px Inter, sans-serif";
      ctx.fillText(`Q ${values[best.key].toFixed(1)}`, px + 16, py + 28);

      if (isGoal) {
        ctx.fillStyle = "#2f7d5c";
        ctx.font = "800 28px Inter, sans-serif";
        ctx.fillText("目标", px + 28, py + cell - 28);
      } else if (isTrap) {
        ctx.fillStyle = "#bc4b3f";
        ctx.font = "800 28px Inter, sans-serif";
        ctx.fillText("惩罚", px + 22, py + cell - 28);
      } else {
        drawArrow(px + cell / 2, py + cell / 2 + 10, best.key, Math.abs(values[best.key]) / 12, cell);
      }
    }
  }

  const ax = agent.x * cell + cell / 2;
  const ay = agent.y * cell + cell / 2;
  ctx.beginPath();
  ctx.fillStyle = "#17201b";
  ctx.arc(ax, ay, cell * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 22px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("A", ax, ay + 1);
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";

  episodeValue.textContent = String(episode);
  rewardValue.textContent = String(totalReward);
  stepValue.textContent = String(steps);
  stateText.textContent = `(${agent.x}, ${agent.y})`;
  actionText.textContent = lastAction;
  instantRewardText.textContent = String(lastReward);
  policyText.textContent = lastPolicy;
  alphaOut.textContent = Number(alphaInput.value).toFixed(2);
  gammaOut.textContent = Number(gammaInput.value).toFixed(2);
  epsilonOut.textContent = Number(epsilonInput.value).toFixed(2);
}

for (const input of [alphaInput, gammaInput, epsilonInput]) {
  input.addEventListener("input", render);
}

stepBtn.addEventListener("click", stepLearning);
runBtn.addEventListener("click", toggleRun);
resetBtn.addEventListener("click", resetAll);

document.querySelectorAll(".quiz-options button").forEach((button) => {
  button.addEventListener("click", () => {
    const correct = button.dataset.correct === "true";
    document.querySelector("#quizFeedback").textContent = correct
      ? "正确。ε 越大，随机尝试动作的概率越高。"
      : "再想想：ε 控制随机探索的概率。";
  });
});

resetAll();
