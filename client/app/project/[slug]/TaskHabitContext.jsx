"use client";

import { createContext, useContext, useEffect, useState } from "react";

const TaskHabitContext = createContext(null);

// Local calendar date (not UTC), so the day changes at your midnight.
export function dateKey(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function previousDay(key) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d - 1);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// A streak stays alive until a whole day is missed.
function countStreak(history, today) {
  const days = new Set(history);
  let day = days.has(today) ? today : previousDay(today);
  let streak = 0;
  while (days.has(day)) {
    streak += 1;
    day = previousDay(day);
  }
  return streak;
}

const starterTasks = () => [
  { id: 1, title: "Review project priorities", category: "Work", time: "09:30", done: true },
  { id: 2, title: "Finish the landing page wireframe", category: "Work", time: "11:00", done: false },
  { id: 3, title: "Take a proper lunch break", category: "Wellness", time: "12:30", done: false },
  { id: 4, title: "Pick up groceries for dinner", category: "Personal", time: "16:30", done: false },
];

const starterHabits = () => [
  { id: "water", name: "Drink 8 glasses of water", icon: "💧", streak: 6, done: true },
  { id: "reading", name: "Read for 20 minutes", icon: "📖", streak: 12, done: false },
  { id: "walk", name: "Get outside for a walk", icon: "🌿", streak: 4, done: false },
];

// Converts the old { streak, done } shape into a list of completion dates.
function upgradeHabit(habit) {
  if (Array.isArray(habit.history)) return habit;
  const { streak = 0, done = false, ...rest } = habit;
  const start = done ? 0 : 1;
  const history = Array.from({ length: streak }, (_, i) => dateKey(-(i + start)));
  return { ...rest, history };
}

function upgradeTask(task) {
  return task.done && !task.doneOn ? { ...task, doneOn: dateKey() } : task;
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

export function TaskHabitProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [today, setToday] = useState("");

  useEffect(() => {
    setTasks((read("daymark-tasks") ?? starterTasks()).map(upgradeTask));
    setHabits((read("daymark-habits") ?? starterHabits()).map(upgradeHabit));
    setToday(dateKey());

    // Roll over at midnight, or when the tab is opened again.
    const refresh = () => setToday(dateKey());
    const timer = setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const loaded = today !== "";

  useEffect(() => {
    if (loaded) write("daymark-tasks", tasks);
  }, [tasks, loaded]);

  useEffect(() => {
    if (loaded) write("daymark-habits", habits);
  }, [habits, loaded]);

  const toggleTask = (id) =>
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done, doneOn: task.done ? null : dateKey() } : task,
      ),
    );

  const addTask = (title, category = "Personal", time = "") => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setTasks((current) => [
      ...current,
      { id: Date.now(), title: cleanTitle, category, time: time || "Anytime", done: false },
    ]);
  };

  const deleteTask = (id) => setTasks((current) => current.filter((task) => task.id !== id));

  const toggleHabit = (id) => {
    const day = dateKey();
    setHabits((current) =>
      current.map((habit) => {
        if (habit.id !== id) return habit;
        const history = habit.history.includes(day)
          ? habit.history.filter((d) => d !== day)
          : [...habit.history, day];
        return { ...habit, history };
      }),
    );
  };

  const addHabit = (name) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    setHabits((current) => [
      ...current,
      { id: `habit-${Date.now()}`, name: cleanName, icon: "✦", history: [] },
    ]);
  };

  const deleteHabit = (id) => setHabits((current) => current.filter((habit) => habit.id !== id));

  // Today's route: unfinished tasks carry over, finished ones leave the next day.
  const todayTasks = tasks
    .filter((task) => !task.done || task.doneOn === today)
    .sort((a, b) => sortTime(a.time).localeCompare(sortTime(b.time)));

  const week = loaded ? [6, 5, 4, 3, 2, 1, 0].map((n) => dateKey(-n)) : [];
  const viewHabits = habits.map((habit) => ({
    ...habit,
    done: habit.history.includes(today),
    streak: loaded ? countStreak(habit.history, today) : 0,
    week: week.map((day) => habit.history.includes(day)),
  }));

  return (
    <TaskHabitContext.Provider
      value={{
        loaded,
        tasks: todayTasks,
        habits: viewHabits,
        toggleTask,
        addTask,
        deleteTask,
        toggleHabit,
        addHabit,
        deleteHabit,
      }}
    >
      {children}
    </TaskHabitContext.Provider>
  );
}

function sortTime(time) {
  return /^\d{2}:\d{2}$/.test(time) ? time : "99:99";
}

export function useTaskHabit() {
  const context = useContext(TaskHabitContext);
  if (!context) throw new Error("useTaskHabit must be used within TaskHabitProvider");
  return context;
}