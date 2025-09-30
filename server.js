const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const socketIo = require("socket.io");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/nasan-si-sir")
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/teachers", require("./routes/teachers"));
app.use("/api/students", require("./routes/students"));

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join", (data) => {
    socket.join(data.room);
    console.log(`User ${socket.id} joined room: ${data.room}`);
    console.log(
      `Current rooms for user ${socket.id}:`,
      Array.from(socket.rooms)
    );
  });

  socket.on("teacherLocationUpdate", (data) => {
    // Broadcast teacher location to all students
    socket.to("students").emit("teacherLocationUpdate", data);
  });

  socket.on("teacherStatusUpdate", (data) => {
    // Broadcast teacher status update to all students
    console.log("Received teacherStatusUpdate from frontend:", data);
    console.log("Broadcasting to students room");
    socket.to("students").emit("teacherStatusUpdate", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Make io accessible to routes
app.set("io", io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Server accessible at http://192.168.100.5:${PORT}`);
});
