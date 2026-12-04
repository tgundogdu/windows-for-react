import { PlusIcon, Trash2Icon } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useWebWindow } from "react-web-windows";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type SampleTaskKey = "dragWindow" | "openWithGenerator";
/** Sample tasks keep a translation key so they follow the language; user tasks keep their own text. */
type Task = { id: number; done: boolean } & ({ text: string } | { sampleKey: SampleTaskKey });

/** Keeps the window title in sync with its own state through `setTitle`. */
export const TodoList = () => {
  const { t } = useTranslation("modules");
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, sampleKey: "dragWindow", done: true },
    { id: 2, sampleKey: "openWithGenerator", done: false },
  ]);
  const [text, setText] = useState("");
  const { setTitle } = useWebWindow();
  const openCount = tasks.filter((task) => !task.done).length;

  // `t` changes with the language, so the title is re-translated too.
  useEffect(() => {
    setTitle(t("todoList.title", { count: openCount }));
  }, [openCount, t, setTitle]);

  const getTaskText = (task: Task) => ("sampleKey" in task ? t(`todoList.samples.${task.sampleKey}`) : task.text);

  const addTask = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    setTasks((current) => [...current, { id: Date.now(), text: text.trim(), done: false }]);
    setText("");
  };

  return (
    <div className="flex h-full flex-col">
      <form onSubmit={addTask} className="flex gap-2 border-b p-3">
        <Input value={text} onChange={(event) => setText(event.target.value)} placeholder={t("todoList.newTask")} />
        <Button type="submit" size="icon" aria-label={t("todoList.add")}>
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
            <span className={task.done ? "flex-1 text-muted-foreground line-through" : "flex-1"}>{getTaskText(task)}</span>
            <button
              type="button"
              aria-label={t("todoList.delete")}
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
