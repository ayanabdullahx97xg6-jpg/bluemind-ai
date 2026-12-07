const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const newChatButton = document.getElementById("newChatButton");
const clearButton = document.getElementById("clearButton");

let history = [];
let busy = false;

function addMessage(role, text) {
  welcome.hidden = true;
  const row = document.createElement("div");
  row.className = `message ${role}`;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "Y" : "B";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  // textContent prevents model output from being interpreted as HTML.
  bubble.textContent = text;
  row.append(avatar, bubble);
  messages.appendChild(row);
  row.scrollIntoView({ behavior: "smooth", block: "end" });
  return bubble;
}

function setBusy(value) {
  busy = value;
  sendButton.disabled = value;
  input.disabled = value;
  sendButton.innerHTML = value ? "…" : "<span>↑</span>";
}

async function sendMessage(rawText) {
  const message = rawText.trim();
  if (!message || busy) return;

  addMessage("user", message);
  input.value = "";
  input.style.height = "auto";
  const typing = addMessage("assistant", "Thinking...");
  typing.classList.add("typing");
  setBusy(true);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);

    typing.classList.remove("typing");
    typing.textContent = data.reply;
    history.push({ role: "user", text: message });
    history.push({ role: "model", text: data.reply });
    history = history.slice(-16);
  } catch (error) {
    typing.classList.remove("typing");
    typing.textContent = `Sorry, ${error.message}`;
  } finally {
    setBusy(false);
    input.focus();
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
});

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

function clearChat() {
  if (busy) return;
  history = [];
  messages.replaceChildren();
  welcome.hidden = false;
  input.value = "";
  input.focus();
}

newChatButton.addEventListener("click", clearChat);
clearButton.addEventListener("click", clearChat);

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt || ""));
});