const SAVE_KEY = "pixel_pal_web_save_v1";
const BASE_WIDTH = 380;
const BASE_HEIGHT = 220;

const defaultState = {
  name: "Piko",
  level: 1,
  exp: 0,
  hunger: 80,
  energy: 85,
  mood: 80,
  affinity: 20,
  status_text: "嗨！今天想一起做點什麼呢？"
};

let state = loadState();
let animStep = 0;
let focusRunning = false;
let focusSeconds = 0;
let focusTimer = null;
let toastTimer = null;

const canvas = document.getElementById("petCanvas");
const ctx = canvas.getContext("2d");
const chatInput = document.getElementById("chatInput");
const nameLabel = document.getElementById("nameLabel");
const dialogEl = document.getElementById("dialog");
const focusBadge = document.getElementById("focusBadge");
const focusBtn = document.getElementById("focusBtn");
const timerLabel = document.getElementById("timerLabel");
const toastEl = document.getElementById("toast");

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved && typeof saved === "object") {
      return { ...defaultState, ...saved };
    }
  } catch {
    // 忽略無效存檔或無法存取 localStorage 的環境
  }
  return { ...defaultState };
}

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // 隱私模式或儲存空間受限時仍可正常互動
  }
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function setDialog(text) {
  state.status_text = text;
  dialogEl.textContent = text;
}

function showToast(message) {
  clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.hidden = false;
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3500);
}

function formatTime(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const m = String(Math.floor(safe / 60)).padStart(2, "0");
  const s = String(safe % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function setupCanvasResolution() {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = BASE_WIDTH * dpr;
  canvas.height = BASE_HEIGHT * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function clampAndLevel() {
  ["hunger", "energy", "mood", "affinity"].forEach((k) => {
    state[k] = Math.max(0, Math.min(100, Math.round(state[k])));
  });
  while (state.exp >= state.level * 50) {
    state.exp -= state.level * 50;
    state.level += 1;
    setDialog(`太棒了！我升到 Lv.${state.level} 了！謝謝你陪我！`);
  }
}

function updateUI() {
  clampAndLevel();
  nameLabel.textContent =
    `✦ ${state.name} Lv.${state.level} (EXP ${state.exp}/${state.level * 50})`;
  ["hunger", "energy", "mood", "affinity"].forEach((k) => {
    document.getElementById(`bar-${k}`).style.width = `${state[k]}%`;
    document.getElementById(`val-${k}`).textContent = `${state[k]}%`;
  });
  dialogEl.textContent = state.status_text;
  saveState();
  drawPet();
}

function getEmotion() {
  if (focusRunning) return "focus";
  if (state.energy < 25 || state.hunger < 25) return "tired";
  if (state.mood >= 75) return "happy";
  return "normal";
}

function drawPet() {
  ctx.clearRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  const bob = animStep % 2 === 0 ? -4 : 0;
  const cx = 190;
  const cy = 118 + bob;
  const emo = getEmotion();

  // 背景光點
  ctx.fillStyle = "#45475a";
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * 60;
    const y = 30 + ((i + animStep) % 2) * 8;
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 陰影
  ctx.fillStyle = "#11111b";
  ctx.beginPath();
  ctx.ellipse(190, 186, 50, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const colors = {
    happy: "#cba6f7",
    focus: "#89dceb",
    tired: "#6c7086",
    normal: "#b4befe"
  };
  const bodyColor = colors[emo] || "#b4befe";

  // 耳朵
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = "#cdd6f4";
  ctx.lineWidth = 2;
  ctx.fillRect(cx - 46, cy - 68, 24, 30);
  ctx.strokeRect(cx - 46, cy - 68, 24, 30);
  ctx.fillRect(cx + 22, cy - 68, 24, 30);
  ctx.strokeRect(cx + 22, cy - 68, 24, 30);

  // 身體
  ctx.lineWidth = 3;
  ctx.fillRect(cx - 56, cy - 46, 112, 98);
  ctx.strokeRect(cx - 56, cy - 46, 112, 98);

  // 螢幕臉框
  ctx.fillStyle = "#1e1e2e";
  ctx.strokeStyle = "#45475a";
  ctx.lineWidth = 2;
  ctx.fillRect(cx - 40, cy - 28, 80, 48);
  ctx.strokeRect(cx - 40, cy - 28, 80, 48);

  // 表情
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (emo === "happy") {
    ctx.fillStyle = "#a6e3a1";
    ctx.font = "bold 22px Consolas, monospace";
    ctx.fillText("^", cx - 18, cy - 6);
    ctx.fillText("^", cx + 18, cy - 6);
    ctx.fillStyle = "#f38ba8";
    ctx.font = "bold 16px Consolas, monospace";
    ctx.fillText("ω", cx, cy + 10);
  } else if (emo === "focus") {
    ctx.fillStyle = "#89dceb";
    ctx.fillRect(cx - 26, cy - 12, 16, 8);
    ctx.fillRect(cx + 10, cy - 12, 16, 8);
    ctx.fillRect(cx - 10, cy + 8, 20, 3);
  } else if (emo === "tired") {
    ctx.fillStyle = "#bac2de";
    ctx.fillRect(cx - 26, cy - 9, 16, 3);
    ctx.fillRect(cx + 10, cy - 9, 16, 3);
    ctx.strokeStyle = "#bac2de";
    ctx.beginPath();
    ctx.arc(cx, cy + 9, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#f5e0dc";
    ctx.fillRect(cx - 22, cy - 14, 8, 10);
    ctx.fillRect(cx + 14, cy - 14, 8, 10);
    ctx.fillRect(cx - 8, cy + 8, 16, 3);
  }
}

function actionPet() {
  state.mood += 6;
  state.affinity += 3;
  state.exp += 4;
  setDialog(pick([
    "嘿嘿，摸頭好舒服～",
    "再多摸一下也沒關係喔！",
    "感覺充滿電力了！"
  ]));
  updateUI();
}

function actionFeed() {
  state.hunger += 22;
  state.mood += 8;
  state.exp += 8;
  setDialog(pick([
    "唔～超好吃！能量好像慢慢回來了！",
    "感謝投餵！這是今天最幸福的瞬間！",
    "咔滋咔滋……吃飽了就能繼續陪你囉！"
  ]));
  updateUI();
}

function actionPlay() {
  if (state.energy < 15) {
    setDialog("呼……我有點沒電了，先讓我休息或吃點東西吧。");
    updateUI();
    return;
  }
  state.energy -= 15;
  state.hunger -= 10;
  state.mood += 20;
  state.affinity += 6;
  state.exp += 12;
  setDialog(pick([
    "耶！跟你玩超開心的！",
    "抓不到我吧～再來一局！",
    "親密度上升中！最喜歡和你互動了。"
  ]));
  updateUI();
}

function actionRest() {
  state.energy += 30;
  state.mood += 5;
  state.hunger -= 5;
  state.exp += 5;
  setDialog(pick([
    "伸個懶腰……電力補充完畢！",
    "小睡一下真舒服，準備好繼續出發！",
    "Zzz……夢到一堆閃亮亮的像素點心。"
  ]));
  updateUI();
}

function actionChat() {
  const msg = chatInput.value.trim();
  if (!msg) return;
  chatInput.value = "";
  const low = msg.toLowerCase();

  if (/累|睏|疲倦|不想動/.test(low)) {
    setDialog("辛苦了！不如先休息 5 分鐘，喝口水伸展一下，我會一直在這裡等你。");
    state.mood += 6;
    state.affinity += 4;
  } else if (/嗨|哈囉|早安|午安|晚安|你好|hi|hello/.test(low)) {
    setDialog(`嗨嗨！現在心情指數 ${state.mood}%，隨時準備好陪你！`);
    state.mood += 5;
  } else if (/讚|厲害|好棒|可愛|喜歡/.test(low)) {
    const gain = Math.max(0, Math.min(100, state.affinity + 6) - state.affinity);
    setDialog(
      gain > 0
        ? `嘿嘿，被你稱讚得我像素都發燙了！親密度 +${gain}！`
        : "嘿嘿，被你稱讚得我像素都發燙了！我們的親密度已經滿載囉！"
    );
    state.affinity += 6;
    state.mood += 10;
  } else if (/專注|工作|讀書|寫程式|作業/.test(low)) {
    setDialog("收到！要開啟下方的「專注計時」一起進入心流狀態嗎？");
    state.energy += 4;
  } else if (/笑話|無聊|聊天/.test(low)) {
    setDialog(pick([
      "為什麼程式設計師不喜歡戶外？因為那裡有太多 bug！",
      "你知道嗎？我其實只需要幾個像素就能裝下對你的好感。",
      "如果今天有點無聊，我們可以來測試看看誰比較專心！"
    ]));
    state.mood += 8;
  } else {
    setDialog(pick([
      `我收到你說的「${msg}」了！聽起來很有趣呢，再跟我多說一點吧！`,
      "嗯嗯，我正認真記在記憶體裡～謝謝你跟我分享。",
      `以我 Lv.${state.level} 的觀察，你現在需要一點好心情！`
    ]));
    state.affinity += 2;
  }

  state.exp += 6;
  updateUI();
}

function stopFocus(statusText, badgeText, badgeColor) {
  focusRunning = false;
  clearInterval(focusTimer);
  focusTimer = null;
  focusBadge.textContent = badgeText;
  focusBadge.style.color = badgeColor;
  focusBtn.textContent = "開始專注";
  focusBtn.style.background = "var(--green)";
  timerLabel.textContent = "專注計時 25:00";
  setDialog(statusText);
  updateUI();
}

function toggleFocus(durationSec) {
  if (focusRunning) {
    stopFocus("已暫停專注模式，隨時可以再開始！", "待機中", "var(--green)");
    return;
  }

  focusRunning = true;
  focusSeconds = durationSec;
  focusBadge.textContent = "專注中";
  focusBadge.style.color = "var(--sky)";
  focusBtn.textContent = "取消專注";
  focusBtn.style.background = "var(--pink)";
  timerLabel.textContent = `專注剩餘 ${formatTime(focusSeconds)}`;
  setDialog("進入專注模式！我們一起安靜把目標完成吧！");
  updateUI();

  focusTimer = setInterval(() => {
    focusSeconds -= 1;
    if (focusSeconds <= 0) {
      state.exp += 35;
      state.affinity += 12;
      state.mood += 15;
      stopFocus("專注完成！太強了！獲得大量經驗值與親密度！", "完成！", "var(--yellow)");
      showToast("專注時間結束！辛苦你了！");
      return;
    }
    timerLabel.textContent = `專注剩餘 ${formatTime(focusSeconds)}`;
  }, 1000);
}

// 綁定事件
canvas.addEventListener("click", actionPet);
document.getElementById("feedBtn").addEventListener("click", actionFeed);
document.getElementById("playBtn").addEventListener("click", actionPlay);
document.getElementById("restBtn").addEventListener("click", actionRest);
document.getElementById("chatBtn").addEventListener("click", actionChat);
chatInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.isComposing) {
    actionChat();
  }
});
document.getElementById("focusTestBtn").addEventListener("click", () => toggleFocus(10));
document.getElementById("focusBtn").addEventListener("click", () => toggleFocus(25 * 60));

// 初始化
setupCanvasResolution();
updateUI();
setInterval(() => {
  animStep += 1;
  drawPet();
}, 650);
