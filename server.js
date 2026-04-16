require("dotenv").config();
const express = require("express"); // 👈 Added this
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./src/config/db");
const app = require("./src/app");

// Initialize Database
connectDB();

// Middlewares
app.use(express.static("public"));

// Wrap express app in HTTP server
const server = http.createServer(app);

// Socket setup
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// 🔥 USER SOCKET MAP (Storing userId -> socketId)
const users = {};

// Socket connection logic
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("registerUser", (userId) => {
    users[userId] = socket.id;
    console.log(`User ${userId} associated with socket ${socket.id}`);
  });

  socket.on("disconnect", () => {
    // Efficiently remove user from map
    for (let userId in users) {
      if (users[userId] === socket.id) {
        delete users[userId];
        console.log(`User ${userId} disconnected`);
        break;
      }
    }
  });
});

// 👉 Global access (Useful for sending events from Controllers)
app.set("io", io);
app.set("users", users);

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});