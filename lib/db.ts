
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing");
}

export const sql = neon(databaseUrl);

export async function testDatabaseConnection() {
  try {
    await sql`SELECT NOW()`;
    console.log("NeonDB connected successfully!");
    return true;
  } catch (error) {
    console.error("NeonDB connection failed:", error);
    return false;
  }
}
