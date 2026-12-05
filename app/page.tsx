
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type Priority = "High" | "Medium" | "Low";
type Filter = "All" | "Pending" | "Completed";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
  dueDate?: string | null;
  priority?: Priority;
};

export default function Home() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [error, setError] = useState("");
  const [today, setToday] = useState("");

  // Redirect signed-out users to sign-in
  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/sign-in");
    }
  }, [isPending, session, router]);

  // Automatically get today's local date
  useEffect(() => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    setToday(`${year}-${month}-${day}`);
  }, []);

  // Fetch tasks only after authentication
  useEffect(() => {
    if (session) {
      fetchTodos();
    }
  }, [session]);

  async function fetchTodos() {
    try {
      setLoading(true);

      const response = await fetch("/api/todos");

      if (response.status === 401) {
        router.replace("/sign-in");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load tasks");
      }

      const data = await response.json();
      setTodos(data);
    } catch {
      setError("Could not load tasks. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Sign out
  async function handleSignOut() {
    try {
      await authClient.signOut();
      router.replace("/sign-in");
      router.refresh();
    } catch {
      setError("Could not sign out. Please try again.");
    }
  }

  // Add task
  async function addTodo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      setError("");

      const response = await fetch("/api/todos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          dueDate: dueDate || null,
          priority,
        }),
      });

      if (response.status === 401) {
        router.replace("/sign-in");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to add task");
      }

      const newTodo = await response.json();

      setTodos((current) => [...current, newTodo]);
      setTitle("");
      setDueDate("");
      setPriority("Medium");
    } catch {
      setError("Could not add task. Please try again.");
    }
  }

  // Complete or uncomplete task
  async function toggleTodo(todo: Todo) {
    try {
      setError("");

      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !todo.completed,
        }),
      });

      if (response.status === 401) {
        router.replace("/sign-in");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      setTodos((current) =>
        current.map((item) =>
          item.id === todo.id
            ? { ...item, completed: !item.completed }
            : item
        )
      );
    } catch {
      setError("Could not update task.");
    }
  }

  // Delete task
  async function deleteTodo(id: number) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
      });

      if (response.status === 401) {
        router.replace("/sign-in");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      setTodos((current) =>
        current.filter((todo) => todo.id !== id)
      );
    } catch {
      setError("Could not delete task.");
    }
  }

  // Task statistics
  const totalTasks = todos.length;

  const completedTasks = todos.filter(
    (todo) => todo.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const progress =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  // Search and filter
  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      const matchesSearch = todo.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "All"
          ? true
          : filter === "Pending"
            ? !todo.completed
            : todo.completed;

      return matchesSearch && matchesFilter;
    });
  }, [todos, search, filter]);

  // Priority colors
  const priorityColor = (value?: Priority) => {
    switch (value) {
      case "High":
        return "bg-red-100 text-red-700";
      case "Low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  // Wait until authentication is checked
  if (isPending || !session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-slate-500">
          Checking your account...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-indigo-700">
              DailyMate
            </h1>

            <p className="mt-1 text-slate-500">
              Organize your day. Get things done.
            </p>

            <p className="mt-2 text-sm text-slate-600">
              Welcome, {session.user.name || session.user.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-white px-5 py-3 shadow-sm">
              <p className="text-sm text-slate-500">Today</p>
              <p className="font-semibold">
                {today || "Loading date..."}
              </p>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-xl bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Error message */}
        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Tasks</p>
            <p className="mt-2 text-3xl font-bold">{totalTasks}</p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Pending Tasks</p>
            <p className="mt-2 text-3xl font-bold text-orange-500">
              {pendingTasks}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Completed Tasks</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {completedTasks}
            </p>
          </div>
        </section>

        {/* Progress */}
        <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-3 flex justify-between">
            <h2 className="font-semibold">Your Progress</h2>
            <span className="font-bold text-indigo-600">
              {progress}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        {/* Add Task */}
        <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">Add New Task</h2>

          <form onSubmit={addTodo} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Task Name
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter your task..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Due Date
                </label>

                <input
                  type="date"
                  value={dueDate}
                  min={today || undefined}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Priority
                </label>

                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as Priority)
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
              + Add Task
            </button>
          </form>
        </section>

        {/* Task List */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="text-xl font-bold">My Tasks</h2>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="rounded-xl border border-slate-300 px-4 py-2 outline-none focus:border-indigo-500"
            />
          </div>

          {/* Filters */}
          <div className="mb-5 flex flex-wrap gap-2">
            {(["All", "Pending", "Completed"] as Filter[]).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`rounded-full px-4 py-2 text-sm font-medium ${
                    filter === item
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>

          {/* Tasks */}
          {loading ? (
            <p className="py-8 text-center text-slate-500">
              Loading tasks...
            </p>
          ) : filteredTodos.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-lg font-semibold text-slate-600">
                No tasks found
              </p>

              <p className="mt-1 text-sm text-slate-400">
                Add a new task to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTodos.map((todo) => (
                <div
                  key={todo.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo)}
                      className="mt-1 h-5 w-5 accent-indigo-600"
                    />

                    <div>
                      <p
                        className={`font-medium ${
                          todo.completed
                            ? "text-slate-400 line-through"
                            : "text-slate-800"
                        }`}
                      >
                        {todo.title}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2 text-xs">
                        <span
                          className={`rounded-full px-3 py-1 ${priorityColor(
                            todo.priority
                          )}`}
                        >
                          {todo.priority || "Medium"} Priority
                        </span>

                        {todo.dueDate && (
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                            Due: {todo.dueDate}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteTodo(todo.id)}
                    className="self-end rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 sm:self-auto"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="py-8 text-center text-sm text-slate-400">
          Made with care using DailyMate
        </footer>
      </div>
    </main>
  );
}
