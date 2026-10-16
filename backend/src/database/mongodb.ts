import mongoose from "mongoose";
import { MONGODB_URI } from "../config/constant";
import { migrateConversationsToPairs } from "../services/chatMigration.service";

export const connectToMongoDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);

    console.log("✅ Connected to MongoDB");

    try {
      await migrateConversationsToPairs();
    } catch (error) {
      // The app still runs; the merge is retried on the next start
      console.error("❌ Chat conversation migration failed:", error);
    }
  } catch (error) {
    console.error("❌ Error connecting to MongoDB:", error);

    process.exit(1); // important for production
  }
};

export const connectToMongoDBTest = async () => {
  try {
    const testUri = process.env.MONGODB_TEST_URI || "mongodb://localhost:27017/sahayog_test";
    await mongoose.connect(testUri);
    console.log("✅ Connected to MongoDB Test Database");
  } catch (error) {
    console.error("❌ Error connecting to MongoDB Test Database:", error);
    process.exit(1);
  }
};