import dotenv from "dotenv";
dotenv.config(); // MUST BE FIRST

import http from "http";
import app from "./index";
import { connectToMongoDB } from "./database/mongodb";
import { createSocketServer } from "./socket";

const PORT = process.env.PORT || 8088;

const startServer = async () => {
  try {
    await connectToMongoDB();

    console.log("MongoDB connected successfully");

    // Express and Socket.IO share one HTTP server (and port)
    const server = http.createServer(app);
    createSocketServer(server);

    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
