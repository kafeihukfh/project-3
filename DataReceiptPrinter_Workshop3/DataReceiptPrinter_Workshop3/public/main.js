const socket = io();

// Keep track of how many users are online
let onlineCount = 1;

function setOnlineCount(n) {
  onlineCount = Math.max(1, Number(n) || 1);

  // sketch.js defines setPlayers()
  if (window.setPlayers) {
    window.setPlayers(onlineCount);
  }
}

// Receive updated online user count from the server
socket.on("count", (n) => {
  const countEl = document.getElementById("count");
  if (countEl) {
    countEl.innerText = "Online: " + n;
  }

  setOnlineCount(n);
});

// Receive new text messages from the server
// and forward them to p5 for rendering
socket.on("newText", (data) => {
  // data = { id, text, color: { r, g, b } }
  if (window.addBullet) {
    window.addBullet(data);
  }
});

// Set up the input box once the page has loaded
window.addEventListener("load", () => {
  const input = document.getElementById("msg");
  if (!input) return;

  input.focus();

  // Send message when the user presses Enter
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;

    const text = (input.value || "").trim();
    if (text.length === 0) return;

    // Send the message to the server
    socket.emit("sendText", { text });

    // Clear input after sending
    input.value = "";
  });
});