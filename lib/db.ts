
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing. Check your .env.local file.");
}

export const sql = neon(databaseUrl);

// Test NeonDB connection
export async function testDatabaseConnection() {
  try {
    const result = await sql`SELECT NOW()`;

    console.log("NeonDB connected successfully!");
    console.log("Database response:", result);

    return true;
  } catch (error) {
    console.error("NeonDB connection failed:", error);
    return false;
  }
}
