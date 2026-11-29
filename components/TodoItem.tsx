
"use client";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

type TodoItemProps = {
  todo: Todo;
  onToggle: (todo: Todo) => void;
  onDelete: (id: number) => void;
};

export default function TodoItem({
  todo,
  onToggle,
  onDelete,
}: TodoItemProps) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo)}
          className="h-5 w-5 cursor-pointer"
        />

        <span
          className={
            todo.completed
              ? "text-gray-400 line-through"
              : "text-gray-800"
          }
        >
          {todo.title}
        </span>
      </div>

      <button
        onClick={() => onDelete(todo.id)}
        className="rounded-md bg-red-100 px-3 py-2 text-sm text-red-600 hover:bg-red-200"
      >
        Delete
      </button>
    </div>
  );
}
