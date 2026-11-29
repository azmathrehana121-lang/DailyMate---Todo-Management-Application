
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET: Fetch all tasks
export async function GET() {
  try {
    const todos = await prisma.todo.findMany({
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

// POST: Add a new task
export async function POST(request: Request) {
  try {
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
