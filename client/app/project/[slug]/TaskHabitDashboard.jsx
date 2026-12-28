"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Flame,
  Leaf,
  ListTodo,
  Plus,
  Sparkles,
  Target,
  X,
} from "lucide-react";

const starterTasks = [
  { id: 1, title: "Review project priorities", category: "Work", time: "09:30", done: true },
  { id: 2, title: "Finish the landing page wireframe", category: "Work", time: "11:00", done: false },
  { id: 3, title: "Pick up groceries for dinner", category: "Personal", time: "16:30", done: false },
  { id: 4, title: "Take a proper lunch break", category: "Wellness", time: "12:30", done: false },
];

const starterHabits = [
  { id: "water", name: "Drink 8 glasses of water", icon: "💧", streak: 6, done: true },
  { id: "reading", name: "Read for 20 minutes", icon: "📖", streak: 12, done: false },
  { id: "walk", name: "Get outside for a walk", icon: "🌿", streak: 4, done: false },
];

const filters = ["All", "Work", "Personal", "Wellness"];

export default function TaskHabitDashboard() {
  const [tasks, setTasks] = useState(starterTasks);
  const [habits, setHabits] = useState(starterHabits);
  const [filter, setFilter] = useState("All");
  const [newTask, setNewTask] = useState("");
  const [showTaskInput, setShowTaskInput] = useState(false);

  const completedTasks = tasks.filter((task) => task.done).length;
  const completedHabits = habits.filter((habit) => habit.done).length;
  const visibleTasks = useMemo(
    () => (filter === "All" ? tasks : tasks.filter((task) => task.category === filter)),
    [filter, tasks],
  );
  const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const toggleTask = (id) => {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    );
  };

  const addTask = (event) => {
    event.preventDefault();
    const title = newTask.trim();
    if (!title) return;
    setTasks((current) => [
      ...current,
      { id: Date.now(), title, category: "Personal", time: "Anytime", done: false },
    ]);
    setNewTask("");
    setShowTaskInput(false);
    setFilter("All");
  };

  const toggleHabit = (id) => {
    setHabits((current) =>
      current.map((habit) =>
        habit.id === id ? { ...habit, done: !habit.done } : habit,
      ),
    );
  };

  return (
    <article className="site-container pb-16 pt-24 sm:pt-28">
      <Link
        href="/project"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-gray-600 transition-colors hover:text-emerald-600 dark:text-white/65 dark:hover:text-emerald-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to projects
      </Link>

      <header className="mb-8 mt-6 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-emerald-700 dark:text-emerald-400">
            <Sparkles className="h-4 w-4" />
            Project 01 · Interactive preview
          </p>
          <h1 className="font-Ovo text-4xl leading-tight sm:text-5xl">Daymark</h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-gray-600 dark:text-white/65">
            A little more focus, a little less overwhelm. Keep your tasks and habits moving forward.
          </p>
        </div>
        <span className="rounded-full border border-emerald-700/20 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-800 dark:border-emerald-300/20 dark:text-emerald-300">
          Your personal daily space
        </span>
      </header>

      <section
        aria-label="Daymark to-do list and habit tracker demo"
        className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-[#f7f8f5] shadow-xl shadow-slate-900/5 dark:border-white/10 dark:bg-[#151a19] dark:shadow-black/20"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 px-5 py-4 dark:border-white/10 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-600 text-white">
              <Leaf className="h-5 w-5" />
            </span>
            <div>
              <p className="font-semibold leading-5">daymark</p>
              <p className="text-xs leading-5 text-slate-500 dark:text-white/45">Make today count</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm text-slate-600 shadow-sm dark:bg-white/5 dark:text-white/65">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Interactive demo
          </div>
        </div>

        <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.8fr)] lg:gap-10 lg:p-10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  Your daily overview
                </p>
                <h2 className="mt-1 font-Ovo text-3xl sm:text-4xl">Make it a good day.</h2>
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 text-sm text-slate-600 shadow-sm dark:bg-white/5 dark:text-white/65">
                <Clock3 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Today</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-50" />
              </div>
            </div>

            <div className="mt-7 rounded-3xl bg-[#163d33] p-5 text-white sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-emerald-100/75">A steady pace wins</p>
                  <p className="mt-2 font-Ovo text-2xl">You&apos;re doing great.</p>
                  <p className="mt-1 text-sm text-emerald-50/70">
                    {completedTasks} of {tasks.length} tasks complete
                  </p>
                </div>
                <div
                  className="grid h-[4.25rem] w-[4.25rem] shrink-0 place-items-center rounded-full"
                  style={{
                    background: `conic-gradient(#a7f3d0 ${progress}%, rgba(255,255,255,.16) ${progress}% 100%)`,
                  }}
                  aria-label={`${progress}% of tasks complete`}
                  role="img"
                >
                  <span className="grid h-[3.4rem] w-[3.4rem] place-items-center rounded-full bg-[#163d33] text-sm font-semibold tabular-nums">
                    {progress}%
                  </span>
                </div>
              </div>
              <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-emerald-200 transition-[width] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ListTodo className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                  <h3 className="font-semibold">Today&apos;s tasks</h3>
                  <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-xs text-slate-600 dark:bg-white/10 dark:text-white/60">
                    {tasks.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTaskInput((value) => !value)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-emerald-800 transition-colors hover:bg-emerald-500/10 focus-visible:outline-2 focus-visible:outline-emerald-600 dark:text-emerald-300"
                >
                  {showTaskInput ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {showTaskInput ? "Cancel" : "Add task"}
                </button>
              </div>

              {showTaskInput && (
                <form onSubmit={addTask} className="mt-4 flex gap-2">
                  <label className="sr-only" htmlFor="daymark-new-task">New task</label>
                  <input
                    id="daymark-new-task"
                    autoFocus
                    value={newTask}
                    onChange={(event) => setNewTask(event.target.value)}
                    placeholder="What would you like to get done?"
                    className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none placeholder:text-slate-400 focus:border-emerald-500 dark:border-white/10 dark:bg-white/5 dark:placeholder:text-white/35"
                  />
                  <button
                    type="submit"
                    className="min-h-11 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                  >
                    Add
                  </button>
                </form>
              )}

              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {filters.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={filter === item}
                    onClick={() => setFilter(item)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      filter === item
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                        : "bg-white text-slate-600 hover:bg-slate-200/70 dark:bg-white/5 dark:text-white/60 dark:hover:bg-white/10"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <ul className="mt-3 divide-y divide-slate-200/80 dark:divide-white/10">
                {visibleTasks.map((task) => (
                  <li key={task.id} className="flex items-center gap-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={`${task.done ? "Mark incomplete" : "Complete"}: ${task.title}`}
                      aria-pressed={task.done}
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                        task.done
                          ? "border-emerald-700 bg-emerald-700 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-slate-900"
                          : "border-slate-300 text-transparent hover:border-emerald-600 dark:border-white/25 dark:hover:border-emerald-400"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <span className={`min-w-0 flex-1 text-sm ${task.done ? "text-slate-400 line-through dark:text-white/35" : ""}`}>
                      {task.title}
                    </span>
                    <span className="hidden rounded-full bg-white px-2.5 py-1 text-[11px] text-slate-500 dark:bg-white/5 dark:text-white/50 sm:inline">
                      {task.category}
                    </span>
                    <span className="w-14 text-right text-xs tabular-nums text-slate-500 dark:text-white/45">
                      {task.time}
                    </span>
                  </li>
                ))}
                {visibleTasks.length === 0 && (
                  <li className="py-8 text-center text-sm text-slate-500 dark:text-white/50">
                    Nothing in this list yet. Add a task to get started.
                  </li>
                )}
              </ul>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                  <h3 className="font-semibold">Daily habits</h3>
                </div>
                <span className="text-xs text-slate-500 dark:text-white/45">
                  {completedHabits}/{habits.length} done
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500 dark:text-white/50">
                Small steps, lasting change.
              </p>
              <ul className="mt-4 space-y-2">
                {habits.map((habit) => (
                  <li key={habit.id}>
                    <button
                      type="button"
                      onClick={() => toggleHabit(habit.id)}
                      aria-pressed={habit.done}
                      className={`flex min-h-[4.25rem] w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                        habit.done
                          ? "bg-emerald-50 dark:bg-emerald-400/10"
                          : "bg-[#f7f8f5] hover:bg-slate-100 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
                      }`}
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-lg dark:bg-white/10">
                        {habit.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm font-medium ${habit.done ? "text-emerald-900 dark:text-emerald-200" : ""}`}>
                          {habit.name}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-white/45">
                          <Flame className="h-3 w-3 text-orange-500" />
                          {habit.streak} day streak
                        </span>
                      </span>
                      {habit.done ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5 shrink-0 text-slate-300 dark:text-white/25" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl bg-[#f0ecff] p-5 dark:bg-violet-400/10 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white text-violet-700 dark:bg-white/10 dark:text-violet-300">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-medium text-violet-950 dark:text-violet-100">A gentle reminder</p>
                  <p className="mt-1 text-sm leading-6 text-violet-900/70 dark:text-violet-100/65">
                    Progress isn&apos;t about doing everything. It&apos;s about showing up for what matters.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <p className="text-xs text-slate-500 dark:text-white/45">Tasks finished</p>
                <p className="mt-1 font-Ovo text-2xl">{completedTasks}<span className="text-base text-slate-400">/{tasks.length}</span></p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <p className="text-xs text-slate-500 dark:text-white/45">Habits checked</p>
                <p className="mt-1 font-Ovo text-2xl">{completedHabits}<span className="text-base text-slate-400">/{habits.length}</span></p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </article>
  );
}
