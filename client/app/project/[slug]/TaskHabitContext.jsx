"use client";

import { createContext, useContext, useEffect, useState } from "react";

const TaskHabitContext = createContext(null);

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

export function TaskHabitProvider({ children }) {
  const [tasks, setTasks] = useState(starterTasks);
  const [habits, setHabits] = useState(starterHabits);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedTasks = JSON.parse(localStorage.getItem("daymark-tasks"));
      const savedHabits = JSON.parse(localStorage.getItem("daymark-habits"));
      if (Array.isArray(savedTasks)) setTasks(savedTasks);
      if (Array.isArray(savedHabits)) setHabits(savedHabits);
    } catch {
      // Keep the starter data if stored data is unavailable or invalid.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("daymark-tasks", JSON.stringify(tasks));
  }, [tasks, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("daymark-habits", JSON.stringify(habits));
  }, [habits, loaded]);

  const toggleTask = (id) => {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    );
  };

  const addTask = (title, category = "Personal") => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setTasks((current) => [
      ...current,
      { id: Date.now(), title: cleanTitle, category, time: "Anytime", done: false },
    ]);
  };

  const deleteTask = (id) => setTasks((current) => current.filter((task) => task.id !== id));

  const toggleHabit = (id) => {
    setHabits((current) =>
      current.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              done: !habit.done,
              streak: habit.done ? Math.max(0, habit.streak - 1) : habit.streak + 1,
            }
          : habit,
      ),
    );
  };

  const addHabit = (name) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    setHabits((current) => [
      ...current,
      { id: `habit-${Date.now()}`, name: cleanName, icon: "✦", streak: 0, done: false },
    ]);
  };

  const deleteHabit = (id) =>
    setHabits((current) => current.filter((habit) => habit.id !== id));

  return (
    <TaskHabitContext.Provider
      value={{ tasks, habits, toggleTask, addTask, deleteTask, toggleHabit, addHabit, deleteHabit }}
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
