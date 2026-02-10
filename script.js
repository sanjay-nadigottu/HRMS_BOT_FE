const CHAT_STORAGE_KEY = "sakhi_chat_history";
 
// ✅ ADD THIS FLAG
let isRestoringHistory = false;
 
const chat = document.getElementById("chat");
const input = document.getElementById("question");
document.getElementById("sendBtn").addEventListener("click", ask);
 
async function ask() {
  const question = input.value.trim();
  if (!question) return;
 
  appendMessage("You", question, "user");
  input.value = "";
 
  try {
    const res = await fetch("http://localhost:3000/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });
 
    const data = await res.json();
 
    appendMessage(
      "Sakhi",
      data.answer || "Sorry, I don't have an answer for that.",
      "bot"
    );
  } catch (error) {
    appendMessage("Sakhi", "Oops! Something went wrong. Please try again.", "bot");
  }
}
 
function appendMessage(sender, message, type) {
  const p = document.createElement("p");
  p.classList.add(type);
  p.innerHTML = `<strong>${sender}:</strong> ${escapeHtml(message)}`;
  chat.appendChild(p);
  chat.scrollTop = chat.scrollHeight;
 
  // ✅ SAVE ONLY IF NOT RESTORING
  if (!isRestoringHistory) {
    saveToHistory(sender, message, type);
  }
}
 
function saveToHistory(sender, message, type) {
  const history = JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY)) || [];
 
  history.push({
    sender,
    message,
    type,
    timestamp: Date.now()
  });
 
  localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(history));
}
 
// ✅ ADD THIS FUNCTION
function loadHistory() {
  const history = JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY)) || [];
 
  isRestoringHistory = true;
 
  if (history.length === 0) {
    appendMessage(
      "Sakhi",
      "Hi 👋 I’m Sakhi, your HR assistant. How can I help you today?",
      "bot"
    );
  } else {
    history.forEach(item => {
      const p = document.createElement("p");
      p.classList.add(item.type);
      p.innerHTML = `<strong>${item.sender}:</strong> ${escapeHtml(item.message)}`;
      chat.appendChild(p);
    });
  }
 
  chat.scrollTop = chat.scrollHeight;
  isRestoringHistory = false;
}
 
// ✅ LOAD HISTORY ON PAGE OPEN
loadHistory();
 
// Simple helper to prevent HTML injection
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
 
// Allow pressing Enter to send
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    ask();
  }
});