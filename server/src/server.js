import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

/**
 * Bootstraps database connection and starts the Express HTTP server.
 */
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Bill Samjho server running on http://localhost:${PORT}`);
  });
};

startServer();
