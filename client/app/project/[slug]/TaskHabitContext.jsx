"use client";

import { createContext, useContext, useEffect, useState } from "react";

const TaskHabitContext = createContext(null);
const pad = (n) => String(n).padStart(2, "0");

// Local calendar dates (not UTC), so the day changes at your midnight.
export const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const shift = (key, n) => {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
};
const todayKey = () => toKey(new Date());
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const defaultCategories = ["Work", "Personal", "Wellness"];

const starterTasks = () => [
  {
    id: "t1", title: "Finish the landing page wireframe", category: "Work", time: "11:00", done: false,
    subtasks: [
      { id: "s1", title: "Sketch the hero section", done: true },
      { id: "s2", title: "Lay out the project grid", done: false },
      { id: "s3", title: "Check it on a phone", done: false },
    ],
  },
  { id: "t2", title: "Take a proper lunch break", category: "Wellness", time: "12:30", done: false, subtasks: [] },
];

const starterHabits = () => [
  { id: "water", name: "Drink 8 glasses of water", icon: "💧", history: [], created: todayKey() },
  { id: "reading", name: "Read for 20 minutes", icon: "📖", history: [], created: todayKey() },
];

function upgradeTask(task) {
  return {
    ...task,
    // Older saved tasks used number IDs; everything now expects text.
    id: String(task.id),
    subtasks: (task.subtasks ?? []).map((s) => ({ ...s, id: String(s.id) })),
    doneOn: task.done ? task.doneOn ?? todayKey() : null,
  };
}

function upgradeHabit(habit) {
  let next = habit;
  if (!Array.isArray(habit.history)) {
    // Oldest format: only a streak number and a done flag.
    const { streak = 0, done = false, ...rest } = habit;
    const start = done ? 0 : 1;
    next = { ...rest, history: Array.from({ length: streak }, (_, i) => shift(todayKey(), -(i + start))) };
  }
  return { ...next, id: String(next.id), created: next.created ?? [...next.history].sort()[0] ?? todayKey() };
}

function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked; the app still works for this visit.
  }
}

function currentStreak(days, today) {
  let day = days.has(today) ? today : shift(today, -1);
  let n = 0;
  while (days.has(day)) {
    n += 1;
    day = shift(day, -1);
  }
  return n;
}

function bestStreak(days) {
  let best = 0;
  for (const day of days) {
    if (days.has(shift(day, -1))) continue;
    let n = 1;
    while (days.has(shift(day, n))) n += 1;
    best = Math.max(best, n);
  }
  return best;
}

// A task with subtasks is done exactly when all of them are done.
function settle(task, subtasks) {
  const done = subtasks.length ? subtasks.every((s) => s.done) : task.done;
  return { ...task, subtasks, done, doneOn: done ? task.doneOn ?? todayKey() : null };
}

export function TaskHabitProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [today, setToday] = useState("");

  useEffect(() => {
    setTasks((read("daymark-tasks") ?? starterTasks()).map(upgradeTask));
    setHabits((read("daymark-habits") ?? starterHabits()).map(upgradeHabit));
    setCategories(read("daymark-categories") ?? defaultCategories);
    setToday(todayKey());

    const refresh = () => setToday(todayKey());
    const timer = setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const loaded = today !== "";

  useEffect(() => { if (loaded) write("daymark-tasks", tasks); }, [tasks, loaded]);
  useEffect(() => { if (loaded) write("daymark-habits", habits); }, [habits, loaded]);
  useEffect(() => { if (loaded) write("daymark-categories", categories); }, [categories, loaded]);

  const editTask = (id, change) => setTasks((all) => all.map((t) => (t.id === id ? change(t) : t)));

  const actions = {
    addTask(title, category, time) {
      if (!title.trim()) return;
      setTasks((all) => [
        ...all,
        { id: newId(), title: title.trim(), category, time: time || "Anytime", done: false, doneOn: null, subtasks: [] },
      ]);
    },
    toggleTask(id) {
      editTask(id, (t) => ({
        ...t,
        done: !t.done,
        doneOn: t.done ? null : todayKey(),
        subtasks: t.subtasks.map((s) => ({ ...s, done: !t.done })),
      }));
    },
    deleteTask(id) {
      setTasks((all) => all.filter((t) => t.id !== id));
    },
    addSubtask(taskId, title) {
      if (!title.trim()) return;
      editTask(taskId, (t) => settle(t, [...t.subtasks, { id: newId(), title: title.trim(), done: false }]));
    },
    toggleSubtask(taskId, id) {
      editTask(taskId, (t) => settle(t, t.subtasks.map((s) => (s.id === id ? { ...s, done: !s.done } : s))));
    },
    deleteSubtask(taskId, id) {
      editTask(taskId, (t) => settle(t, t.subtasks.filter((s) => s.id !== id)));
    },
    addCategory(name) {
      const clean = name.trim();
      if (!clean) return null;
      const existing = categories.find((c) => c.toLowerCase() === clean.toLowerCase());
      if (existing) return existing;
      setCategories((all) => [...all, clean]);
      return clean;
    },
    deleteCategory(name) {
      const rest = categories.filter((c) => c !== name);
      if (!rest.length) return;
      setCategories(rest);
      setTasks((all) => all.map((t) => (t.category === name ? { ...t, category: rest[0] } : t)));
    },
    addHabit(name) {
      if (!name.trim()) return;
      setHabits((all) => [...all, { id: newId(), name: name.trim(), icon: "✦", history: [], created: todayKey() }]);
    },
    toggleHabit(id, day = todayKey()) {
      setHabits((all) =>
        all.map((h) =>
          h.id === id
            ? { ...h, history: h.history.includes(day) ? h.history.filter((d) => d !== day) : [...h.history, day] }
            : h,
        ),
      );
    },
    deleteHabit(id) {
      setHabits((all) => all.filter((h) => h.id !== id));
    },
  };

  const time = (t) => (/^\d{2}:\d{2}$/.test(t.time) ? t.time : "99:99");
  // Unfinished tasks carry over; finished ones leave the next day.
  const todayTasks = tasks
    .filter((t) => !t.done || t.doneOn === today)
    .sort((a, b) => time(a).localeCompare(time(b)));

  const viewHabits = habits.map((h) => {
    const days = new Set(h.history);
    return {
      ...h,
      days,
      done: days.has(today),
      streak: loaded ? currentStreak(days, today) : 0,
      best: loaded ? bestStreak(days) : 0,
      start: [h.created, ...h.history].sort()[0],
    };
  });

  return (
    <TaskHabitContext.Provider
      value={{ loaded, today, tasks: todayTasks, habits: viewHabits, categories, ...actions }}
    >
      {children}
    </TaskHabitContext.Provider>
  );
}

export function useTaskHabit() {
  const context = useContext(TaskHabitContext);
  if (!context) throw new Error("useTaskHabit must be used within TaskHabitProvider");
  return context;
}