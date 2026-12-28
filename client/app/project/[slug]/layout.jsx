"use client";

import { TaskHabitProvider } from "./TaskHabitContext";

export default function DaymarkLayout({ children }) {
  return <TaskHabitProvider>{children}</TaskHabitProvider>;
}
