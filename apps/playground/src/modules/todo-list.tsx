import { PlusIcon, Trash2Icon } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useWebWindow } from "react-web-windows";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Task = { id: number; text: string; done: boolean };

/** Keeps the window title in sync with its own state through `setTitle`. */
export const TodoList = () => {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, text: "Pencereyi sürükle", done: true },
    { id: 2, text: "Generator ile bir modül aç", done: false },
  ]);
  const [text, setText] = useState("");
  const { setTitle } = useWebWindow();
  const openCount = tasks.filter((task) => !task.done).length;

  useEffect(() => {
    setTitle(`Görev Listesi (${openCount})`);
  }, [openCount, setTitle]);

  const addTask = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    setTasks((current) => [...current, { id: Date.now(), text: text.trim(), done: false }]);
    setText("");
  };

  return (
    <div className="flex h-full flex-col">
      <form onSubmit={addTask} className="flex gap-2 border-b p-3">
        <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Yeni görev…" />
        <Button type="submit" size="icon" aria-label="Ekle">
          <PlusIcon />
        </Button>
      </form>
      <ul className="min-h-0 flex-1 divide-y overflow-auto">
        {tasks.map((task) => (
          <li key={task.id} className="group flex items-center gap-3 px-3 py-2 text-sm">
            <input
              type="checkbox"
              checked={task.done}
              onChange={() =>
                setTasks((current) => current.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item)))
              }
            />
            <span className={task.done ? "flex-1 text-muted-foreground line-through" : "flex-1"}>{task.text}</span>
            <button
              type="button"
              aria-label="Sil"
              className="opacity-0 group-hover:opacity-100"
              onClick={() => setTasks((current) => current.filter((item) => item.id !== task.id))}
            >
              <Trash2Icon className="size-4 text-muted-foreground" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
