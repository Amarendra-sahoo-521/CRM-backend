import app from "./app";
import { env } from "./config/env";
import { connectDB } from "./config/db";

import "./models";

const start = async (): Promise<void> => {
  await connectDB();
  const server = app.listen(env.port, () =>
    console.log(`Server running on port ${env.port} (${env.nodeEnv})`)
  );

  const shutdown = () => server.close(() => process.exit(0));

  process.on("SIGINT", shutdown); // for ctrl + c 
  process.on("SIGTERM", shutdown); // sent by deployment platforms, process managers
  process.on("unhandledRejection", (err) => {
    console.error("Unhandled rejection:", err);
    server.close(() => process.exit(1));
  }); // unhandled error occur in any HTTP request 
};

start().catch((err: Error) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});