"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BarChart3,
  Check,
  CheckCircle2,
  Flame,
  LayoutDashboard,
  Leaf,
  ListTodo,
  Plus,
  Sparkles,
  Trash2,
  Target,
  X,
} from "lucide-react";
import { useTaskHabit } from "./TaskHabitContext";

const filters = ["All", "Work", "Personal", "Wellness"];

export default function TaskHabitDashboard({ view = "overview" }) {
  const { tasks, habits, toggleTask, addTask, deleteTask, toggleHabit, addHabit, deleteHabit } =
    useTaskHabit();
  const [filter, setFilter] = useState("All");
  const [taskDraft, setTaskDraft] = useState("");
  const [habitDraft, setHabitDraft] = useState("");
  const [showTaskInput, setShowTaskInput] = useState(false);
  const [showHabitInput, setShowHabitInput] = useState(false);

  const completedTasks = tasks.filter((task) => task.done).length;
  const completedHabits = habits.filter((habit) => habit.done).length;
  const taskProgress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const habitProgress = habits.length ? Math.round((completedHabits / habits.length) * 100) : 0;
  const visibleTasks = useMemo(
    () => (filter === "All" ? tasks : tasks.filter((task) => task.category === filter)),
    [filter, tasks],
  );

  const submitTask = (event) => {
    event.preventDefault();
    if (!taskDraft.trim()) return;
    addTask(taskDraft, filter === "All" ? "Personal" : filter);
    setTaskDraft("");
    setShowTaskInput(false);
  };

  const submitHabitForm = (event) => {
    event.preventDefault();
    if (!habitDraft.trim()) return;
    addHabit(habitDraft);
    setHabitDraft("");
    setShowHabitInput(false);
  };

  const navItems = [
    { href: "/project/daymark/overview", label: "Overview", icon: LayoutDashboard, key: "overview" },
    { href: "/project/daymark/todo", label: "To-do list", icon: ListTodo, key: "todo" },
    { href: "/project/daymark/habit", label: "Habit tracker", icon: Target, key: "habit" },
  ];

  const title =
    view === "todo" ? "Your tasks" : view === "habit" ? "Habit tracker" : "Good morning.";
  const eyebrow =
    view === "todo" ? "To-do list" : view === "habit" ? "Daily routines" : "Daily overview";

  return (
    <article className="min-h-screen w-full bg-[#eef1eb] text-slate-900 dark:bg-[#111513] dark:text-white">
      <section className="mx-auto flex min-h-screen max-w-[1800px]">
        <aside className="fixed inset-y-0 left-0 z-20 flex w-[76px] flex-col border-r border-slate-200/80 bg-[#f9faf7] px-3 py-5 dark:border-white/10 dark:bg-[#171c19] sm:w-[220px] sm:px-4">
          <Link href="/project/daymark/overview" className="flex items-center gap-3 px-1.5 sm:px-2">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#18755a] text-white shadow-sm">
              <Leaf className="h-5 w-5" />
            </span>
            <div className="hidden sm:block">
              <p className="font-semibold leading-5">daymark</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-white/45">Make today count</p>
            </div>
          </Link>

          <nav aria-label="Daymark pages" className="mt-10 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center justify-center gap-3 rounded-2xl px-3 text-sm font-medium transition-colors sm:justify-start ${
                    active
                      ? "bg-[#dcebe3] text-[#17634d] dark:bg-emerald-400/12 dark:text-emerald-300"
                      : "text-slate-500 hover:bg-white hover:text-slate-900 dark:text-white/55 dark:hover:bg-white/5 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto hidden rounded-2xl bg-[#eef4ef] p-3.5 dark:bg-white/[0.04] sm:block">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-white/60">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              Today&apos;s progress
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <div className="h-full rounded-full bg-emerald-600" style={{ width: `${taskProgress}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-white/45">{taskProgress}% of tasks complete</p>
          </div>
        </aside>

        <main className="ml-[76px] min-w-0 flex-1 px-4 py-5 sm:ml-[220px] sm:px-7 sm:py-7 lg:px-10 lg:py-9">
          <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#18755a] dark:text-emerald-400">{eyebrow}</p>
              <h1 className="mt-1 font-Ovo text-3xl sm:text-4xl lg:text-[2.8rem]">{title}</h1>
            </div>
            {view !== "overview" && (
              <span className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-white/50">
                Today
              </span>
            )}
          </header>

          {view === "overview" && (
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,.75fr)]">
              <div className="space-y-5">
                <section className="grid gap-4 sm:grid-cols-3">
                  <MetricCard label="Tasks complete" value={`${completedTasks}/${tasks.length}`} progress={taskProgress} color="emerald" />
                  <MetricCard label="Habits checked" value={`${completedHabits}/${habits.length}`} progress={habitProgress} color="violet" />
                  <MetricCard label="Focus score" value={`${taskProgress}%`} progress={taskProgress} color="amber" />
                </section>
                <section className="rounded-[2rem] border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-white/[0.035] sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-white/45">Today&apos;s tasks</p>
                      <h2 className="mt-1 text-xl font-semibold">Stay on track</h2>
                    </div>
                    <Link href="/project/daymark/todo" className="min-h-11 rounded-full border border-slate-200 px-4 text-sm inline-flex items-center dark:border-white/10">
                      View all
                    </Link>
                  </div>
                  <TaskList tasks={tasks.slice(0, 4)} toggleTask={toggleTask} deleteTask={deleteTask} compact />
                </section>
              </div>

              <aside className="space-y-5">
                <section className="rounded-[2rem] bg-[#183e34] p-5 text-white sm:p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-emerald-100/70">A steady pace wins</p>
                      <h2 className="mt-2 font-Ovo text-2xl">You&apos;re doing great.</h2>
                    </div>
                    <span className="grid h-16 w-16 place-items-center rounded-full border-[7px] border-emerald-200/25 text-sm font-semibold">
                      {taskProgress}%
                    </span>
                  </div>
                  <div className="mt-7 h-1.5 overflow-hidden rounded-full bg-white/15">
                    <div className="h-full rounded-full bg-emerald-200" style={{ width: `${taskProgress}%` }} />
                  </div>
                </section>

                <section className="rounded-[2rem] border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-white/[0.035] sm:p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold">Daily habits</h2>
                    <Link href="/project/daymark/habit" className="text-sm text-[#18755a] dark:text-emerald-400">Manage</Link>
                  </div>
                  <HabitList habits={habits.slice(0, 4)} toggleHabit={toggleHabit} deleteHabit={deleteHabit} compact />
                </section>
              </aside>
            </div>
          )}

          {view === "todo" && (
            <section className="mx-auto max-w-5xl rounded-[2rem] border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-white/[0.035] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500 dark:text-white/45">{completedTasks} completed</p>
                  <h2 className="mt-1 text-xl font-semibold">Today&apos;s tasks</h2>
                </div>
                <button type="button" onClick={() => setShowTaskInput((value) => !value)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#18755a] px-4 text-sm font-semibold text-white">
                  {showTaskInput ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {showTaskInput ? "Cancel" : "Add task"}
                </button>
              </div>

              {showTaskInput && (
                <form onSubmit={submitTask} className="mt-5 flex gap-2">
                  <label htmlFor="task-name" className="sr-only">Task name</label>
                  <input id="task-name" autoFocus value={taskDraft} onChange={(event) => setTaskDraft(event.target.value)} placeholder="What needs to be done?" className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-[#f8faf7] px-4 text-sm outline-none focus:border-emerald-600 dark:border-white/10 dark:bg-white/5" />
                  <button type="submit" className="min-h-12 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white dark:bg-white dark:text-slate-900">Add</button>
                </form>
              )}

              <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
                {filters.map((item) => (
                  <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium ${filter === item ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-white/60"}`}>
                    {item}
                  </button>
                ))}
              </div>
              <TaskList tasks={visibleTasks} toggleTask={toggleTask} deleteTask={deleteTask} />
            </section>
          )}

          {view === "habit" && (
            <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div className="rounded-[2rem] border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-white/[0.035] sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-white/45">{completedHabits} checked today</p>
                    <h2 className="mt-1 text-xl font-semibold">Your habits</h2>
                  </div>
                  <button type="button" onClick={() => setShowHabitInput((value) => !value)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#7c61bd] px-4 text-sm font-semibold text-white">
                    {showHabitInput ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    {showHabitInput ? "Cancel" : "Add habit"}
                  </button>
                </div>

                {showHabitInput && (
                  <form onSubmit={submitHabitForm} className="mt-5 flex gap-2">
                    <label htmlFor="habit-name" className="sr-only">Habit name</label>
                    <input id="habit-name" autoFocus value={habitDraft} onChange={(event) => setHabitDraft(event.target.value)} placeholder="Name a new habit" className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-[#f8faf7] px-4 text-sm outline-none focus:border-violet-600 dark:border-white/10 dark:bg-white/5" />
                    <button type="submit" className="min-h-12 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white dark:bg-white dark:text-slate-900">Add</button>
                  </form>
                )}
                <HabitList habits={habits} toggleHabit={toggleHabit} deleteHabit={deleteHabit} />
              </div>

              <aside className="h-fit rounded-[2rem] bg-[#f0ecf8] p-5 dark:bg-violet-400/10 sm:p-6">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-violet-700 dark:bg-white/10 dark:text-violet-300">
                  <BarChart3 className="h-5 w-5" />
                </span>
                <p className="mt-5 text-sm text-violet-800/70 dark:text-violet-100/60">Habit completion</p>
                <p className="mt-1 font-Ovo text-4xl text-violet-950 dark:text-violet-100">{habitProgress}%</p>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-violet-200 dark:bg-white/10">
                  <div className="h-full rounded-full bg-violet-600" style={{ width: `${habitProgress}%` }} />
                </div>
              </aside>
            </section>
          )}
        </main>
      </section>
    </article>
  );
}

function MetricCard({ label, value, progress, color }) {
  const colors = { emerald: "bg-emerald-100 text-emerald-800", violet: "bg-violet-100 text-violet-800", amber: "bg-amber-100 text-amber-800" };
  return (
    <div className="rounded-[1.75rem] border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-white/[0.035]">
      <p className="text-xs text-slate-500 dark:text-white/45">{label}</p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <p className="font-Ovo text-3xl">{value}</p>
        <span className={`rounded-full px-2.5 py-1 text-xs ${colors[color]} dark:bg-white/10 dark:text-white/70`}>{progress}%</span>
      </div>
    </div>
  );
}

function TaskList({ tasks, toggleTask, deleteTask, compact = false }) {
  return (
    <ul className="mt-4 divide-y divide-slate-200/80 dark:divide-white/10">
      {tasks.map((task) => (
        <li key={task.id} className="group flex min-h-[58px] items-center gap-3 py-2.5">
          <button type="button" aria-pressed={task.done} onClick={() => toggleTask(task.id)} aria-label={`${task.done ? "Mark incomplete" : "Complete"}: ${task.title}`} className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${task.done ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-300 text-transparent hover:border-emerald-600 dark:border-white/25"}`}>
            <Check className="h-3.5 w-3.5" />
          </button>
          <span className={`min-w-0 flex-1 text-sm ${task.done ? "text-slate-400 line-through dark:text-white/35" : ""}`}>{task.title}</span>
          {!compact && <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-500 dark:bg-white/5 dark:text-white/50 sm:inline">{task.category}</span>}
          <span className="w-14 text-right text-xs text-slate-400">{task.time}</span>
          {!compact && (
            <button type="button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-300 opacity-100 hover:bg-red-50 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100">
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </li>
      ))}
      {tasks.length === 0 && <li className="py-10 text-center text-sm text-slate-500 dark:text-white/45">Nothing here yet.</li>}
    </ul>
  );
}

function HabitList({ habits, toggleHabit, deleteHabit, compact = false }) {
  return (
    <ul className="mt-4 space-y-2">
      {habits.map((habit) => (
        <li key={habit.id} className="group flex items-center gap-2">
          <button type="button" aria-pressed={habit.done} onClick={() => toggleHabit(habit.id)} className={`flex min-h-[68px] min-w-0 flex-1 items-center gap-3 rounded-2xl p-3 text-left ${habit.done ? "bg-emerald-50 dark:bg-emerald-400/10" : "bg-[#f7f8f5] hover:bg-slate-100 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"}`}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-lg dark:bg-white/10">{habit.icon}</span>
            <span className="min-w-0 flex-1">
              <span className={`block truncate text-sm font-medium ${habit.done ? "text-emerald-900 dark:text-emerald-200" : ""}`}>{habit.name}</span>
              <span className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-white/45"><Flame className="h-3 w-3 text-orange-500" />{habit.streak} day streak</span>
            </span>
            {habit.done ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" /> : <div className="h-5 w-5 shrink-0 rounded-full border-2 border-slate-300 dark:border-white/25" />}
          </button>
          {!compact && (
            <button type="button" onClick={() => deleteHabit(habit.id)} aria-label={`Delete ${habit.name}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-300 hover:bg-red-50 hover:text-red-500">
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </li>
      ))}
      {habits.length === 0 && <li className="py-10 text-center text-sm text-slate-500 dark:text-white/45">No habits yet.</li>}
    </ul>
  );
}
