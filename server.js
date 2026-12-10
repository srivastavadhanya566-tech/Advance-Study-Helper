// Bridge between the browser and the Java program.
// It does NOT contain any study logic - it only passes text back and forth.
const express = require("express");
const { WebSocketServer } = require("ws");
const { spawn } = require("child_process");
const path = require("path");

const app = express();
app.use(express.static(path.join(__dirname, "public"))); // serves index.html, style.css, script.js

const server = app.listen(3000, function () {
  console.log("Open http://localhost:3000");
});
const wss = new WebSocketServer({ server });

// Every browser tab gets its own copy of the Java program.
wss.on("connection", function (ws) {
  const java = spawn(
    "java",
    ["-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "StudyHelper"],
    { cwd: path.join(__dirname, "java-app") }
  );

  java.stdout.on("data", function (d) { ws.send(d.toString()); });   // Java output -> browser
  java.stderr.on("data", function (d) { ws.send(d.toString()); });
  java.on("error", function (e) {
    ws.send("[bridge] Could not start Java: " + e.message +
            "\nDid you run 'javac StudyHelper.java' inside java-app?\n");
  });
  java.on("exit", function () {
    ws.send("\n[session ended - refresh the page to start again]\n");
  });

  ws.on("message", function (m) {                                    // browser input -> Java
    if (java.stdin.writable) java.stdin.write(m.toString() + "\n");
  });
  ws.on("close", function () { java.kill(); });
});