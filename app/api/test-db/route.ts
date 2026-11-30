import { NextResponse } from "next/server";
import { connection } from "next/server";
import { testDatabaseConnection } from "@/lib/db";

export async function GET() {
  await connection();

  try {
    const connected = await testDatabaseConnection();

    return NextResponse.json(
      {
        success: connected,
        message: connected
          ? "NeonDB connected successfully!"
          : "NeonDB connection failed",
      },
      { status: connected ? 200 : 500 }
    );
  } catch (error) {
    console.error("Test DB API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Database connection test failed",
      },
      { status: 500 }
    );
  }
}
