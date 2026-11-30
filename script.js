// The only JavaScript in the project: connect to the server and pass text both ways.
const output = document.getElementById("output");
const status = document.getElementById("status");
const command = document.getElementById("command");

// 1. Open a connection to the server (which is running your Java program)
const socket = new WebSocket("ws://" + location.host);

socket.onopen = () => { status.textContent = "connected"; status.className = "status connected"; };
socket.onclose = () => { status.textContent = "disconnected"; status.className = "status disconnected"; };

// 2. Whatever Java prints gets added to the output box
socket.onmessage = (event) => {
  output.textContent += event.data;
  output.scrollTop = output.scrollHeight;
};

// 3. Show what the user typed, then send it to Java
function send(text) {
  output.textContent += "> " + text + "\n";
  socket.send(text);
}

document.getElementById("input-form").addEventListener("submit", (e) => {
  e.preventDefault();
  send(command.value);
  command.value = "";
});

document.getElementById("folder-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("folder-name").value.trim();
  if (name) send("#" + name);
});

document.querySelectorAll("[data-send]").forEach((btn) => {
  btn.addEventListener("click", () => send(btn.dataset.send));
});
