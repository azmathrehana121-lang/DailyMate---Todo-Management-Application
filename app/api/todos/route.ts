
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// Check whether the user is signed in
async function getCurrentUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user ?? null;
}

// GET: Fetch only the signed-in user's tasks
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const todos = await prisma.todo.findMany({
      where: { userId: user.id },
      orderBy: { id: "desc" },
    });

    return NextResponse.json(
      todos.map((todo) => ({
        ...todo,
        dueDate: todo.dueDate
          ? todo.dueDate.toISOString().slice(0, 10)
          : null,
      }))
    );
  } catch (error) {
    console.error("GET todos error:", error);

    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

// POST: Add a task for the signed-in user
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    if (!title) {
      return NextResponse.json(
        { error: "Task title is required" },
        { status: 400 }
      );
    }

    const priority = ["High", "Medium", "Low"].includes(body.priority)
      ? body.priority
      : "Medium";

    const dueDate =
      typeof body.dueDate === "string" && body.dueDate
        ? new Date(`${body.dueDate}T00:00:00.000Z`)
        : null;

    if (dueDate && Number.isNaN(dueDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid due date" },
        { status: 400 }
      );
    }

    const todo = await prisma.todo.create({
      data: {
        title,
        priority,
        dueDate,
        userId: user.id,
      },
    });

    return NextResponse.json(
      {
        ...todo,
        dueDate: todo.dueDate
          ? todo.dueDate.toISOString().slice(0, 10)
          : null,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST todos error:", error);

    return NextResponse.json(
      { error: "Failed to add task" },
      { status: 500 }
    );
  }
}
