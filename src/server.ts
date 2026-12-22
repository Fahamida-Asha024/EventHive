
import app from "./app";
import { env } from "./config/env";
import { testDatabaseConnection } from "./config/db";

const startServer = async (): Promise<void> => {
  try {
    // Check PostgreSQL connection
    await testDatabaseConnection();

    // Start Express server
    app.listen(env.PORT, "0.0.0.0", () => {
      console.log(`EventHive server running on port ${env.PORT}`);
      console.log(`API URL: http://localhost:${env.PORT}/api/v1`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
