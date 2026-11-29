import { NextResponse } from "next/server";
import { testDatabaseConnection } from "@/lib/db";

export async function GET() {
  const connected = await testDatabaseConnection();

  return NextResponse.json({
    success: connected,
    message: connected
      ? "NeonDB connected successfully!"
      : "NeonDB connection failed",
  });
}