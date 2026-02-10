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

    appendMessage("Sakhi", data.answer || "Sorry, I don't have an answer for that.", "bot");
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
}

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
