"use client";

import Link from "next/link";
import { useState } from "react";
import { Anchor, Check, Compass, Plus, Sailboat, Trash2, TowerControl } from "lucide-react";
import { useTaskHabit } from "./TaskHabitContext";
import s from "./Daymark.module.css";

const categories = ["Work", "Personal", "Wellness"];

const pages = [
  { key: "overview", label: "Chart", href: "/project/daymark/overview", icon: Compass },
  { key: "todo", label: "Tasks", href: "/project/daymark/todo", icon: Anchor },
  { key: "habit", label: "Habits", href: "/project/daymark/habit", icon: TowerControl },
];

const headings = {
  overview: ["Today's voyage", "Chart your day"],
  todo: ["Buoys on your route", "Tasks"],
  habit: ["Lights you keep burning", "Habits"],
};

export default function TaskHabitDashboard({ view = "overview" }) {
  const data = useTaskHabit();
  const [eyebrow, title] = headings[view] ?? headings.overview;

  return (
    <article className={s.root}>
      <main className={s.page}>
        <header className={s.header}>
          <p className={s.eyebrow}>{eyebrow}</p>
          <h1>{title}</h1>
        </header>

        {!data.loaded ? (
          <p className={s.empty}>Unrolling the chart…</p>
        ) : view === "todo" ? (
          <Tasks {...data} />
        ) : view === "habit" ? (
          <Habits {...data} />
        ) : (
          <Overview {...data} />
        )}
      </main>

      <nav aria-label="Daymark pages" className={s.dock}>
        {pages.map(({ key, label, href, icon: Icon }) => (
          <Link key={key} href={href} aria-current={view === key ? "page" : undefined}>
            <Icon size={20} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </article>
  );
}

function Overview({ tasks, habits, toggleTask, toggleHabit }) {
  const done = tasks.filter((t) => t.done).length;
  const lit = habits.filter((h) => h.done).length;
  const next = tasks.find((t) => !t.done);

  return (
    <>
      <SeaChart tasks={tasks} toggleTask={toggleTask} />

      <section className={s.log}>
        <div>
          <strong>{done}/{tasks.length}</strong>
          <span>buoys reached</span>
        </div>
        <div>
          <strong>{lit}/{habits.length}</strong>
          <span>lights burning</span>
        </div>
        <div className={s.next}>
          <strong>{next ? next.title : tasks.length ? "Safe in harbour" : "Open water"}</strong>
          <span>{next ? `next buoy · ${next.time}` : tasks.length ? "all tasks done" : "add your first task"}</span>
        </div>
      </section>

      <Coast habits={habits} toggleHabit={toggleHabit} />
    </>
  );
}

// Buoys zigzag from the harbour (left) to the end of the day (right).
function SeaChart({ tasks, toggleTask }) {
  const points = [{ x: 0, y: 160 }, ...tasks.map((_, i) => ({ x: i + 1, y: i % 2 ? 215 : 95 }))];
  const step = 150;
  const width = Math.max(720, tasks.length * step + 140);
  const gap = tasks.length ? (width - 140) / tasks.length : 0;
  const placed = points.map((p) => ({ x: 56 + p.x * gap, y: p.y }));
  const route = placed
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = placed[i - 1];
      const mid = (prev.x + p.x) / 2;
      return `C ${mid} ${prev.y}, ${mid} ${p.y}, ${p.x} ${p.y}`;
    })
    .join(" ");

  // The boat waits beside the furthest buoy you have reached.
  const reached = tasks.reduce((last, task, i) => (task.done ? i + 1 : last), 0);
  const boat = placed[reached];

  return (
    <div className={s.chartScroll}>
      <div className={s.chart} style={{ width }}>
        <svg width={width} height="300" aria-hidden="true">
          <path d={route} className={s.route} />
        </svg>
        <span className={s.harbour} style={{ left: placed[0].x, top: placed[0].y }}>Harbour</span>
        {tasks.map((task, i) => (
          <button
            key={task.id}
            type="button"
            className={s.buoy}
            aria-pressed={task.done}
            onClick={() => toggleTask(task.id)}
            style={{ left: placed[i + 1].x, top: placed[i + 1].y }}
          >
            <span className={s.float}>{task.done && <Check size={18} strokeWidth={3} />}</span>
            <span className={s.tag}>
              <b>{task.title}</b>
              <small>{task.time}</small>
            </span>
          </button>
        ))}
        <span className={s.boat} style={{ left: boat.x, top: boat.y - 38 }} aria-hidden="true">
          <Sailboat size={34} />
        </span>
      </div>
    </div>
  );
}

function Tasks({ tasks, toggleTask, addTask, deleteTask }) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [category, setCategory] = useState("Personal");
  const [filter, setFilter] = useState("All");
  const visible = filter === "All" ? tasks : tasks.filter((t) => t.category === filter);

  const submit = (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    addTask(title, category, time);
    setTitle("");
    setTime("");
    setFilter("All");
  };

  return (
    <>
      <form onSubmit={submit} className={s.form}>
        <input className={s.grow} aria-label="Task name" placeholder="Drop a new buoy…" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input aria-label="Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button type="submit"><Plus size={18} /> Add</button>
      </form>

      <div className={s.filters}>
        {["All", ...categories].map((c) => (
          <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>
        ))}
      </div>

      <ol className={s.line}>
        {visible.map((task) => (
          <li key={task.id} data-done={task.done}>
            <button type="button" className={s.knot} aria-pressed={task.done} aria-label={`${task.done ? "Mark incomplete" : "Complete"}: ${task.title}`} onClick={() => toggleTask(task.id)}>
              {task.done && <Check size={16} strokeWidth={3} />}
            </button>
            <div className={s.entry}>
              <b>{task.title}</b>
              <small>{task.time} · {task.category}</small>
            </div>
            <button type="button" className={s.trash} aria-label={`Delete ${task.title}`} onClick={() => deleteTask(task.id)}>
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ol>
      {!visible.length && <p className={s.empty}>Open water. Nothing here yet.</p>}
    </>
  );
}

function Habits({ habits, toggleHabit, addHabit, deleteHabit }) {
  const [name, setName] = useState("");

  const submit = (event) => {
    event.preventDefault();
    addHabit(name);
    setName("");
  };

  return (
    <>
      <form onSubmit={submit} className={s.form}>
        <input className={s.grow} aria-label="Habit name" placeholder="Build a new lighthouse…" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit"><Plus size={18} /> Add</button>
      </form>
      <Coast habits={habits} toggleHabit={toggleHabit} deleteHabit={deleteHabit} />
    </>
  );
}

function Coast({ habits, toggleHabit, deleteHabit }) {
  if (!habits.length) return <p className={s.empty}>A dark coast. Add a habit to light it.</p>;

  return (
    <ul className={s.coast}>
      {habits.map((habit) => (
        <li key={habit.id} data-lit={habit.done}>
          <button type="button" className={s.tower} aria-pressed={habit.done} onClick={() => toggleHabit(habit.id)}>
            <Lighthouse streak={habit.streak} lit={habit.done} />
            <b>{habit.icon} {habit.name}</b>
            <small>{habit.streak} day streak</small>
            <span className={s.week} aria-label={`${habit.week.filter(Boolean).length} of the last 7 days`}>
              {habit.week.map((on, i) => <i key={i} data-on={on} />)}
            </span>
          </button>
          {deleteHabit && (
            <button type="button" className={s.trash} aria-label={`Delete ${habit.name}`} onClick={() => deleteHabit(habit.id)}>
              <Trash2 size={16} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

// The beam reaches further as the streak grows (maximum at 14 days).
function Lighthouse({ streak, lit }) {
  const reach = 24 + Math.min(streak, 14) * 4;
  const glow = lit ? 0.85 : streak ? 0.25 : 0;

  return (
    <svg className={s.lighthouse} viewBox="0 0 180 120" width="180" height="120" aria-hidden="true">
      <g className={s.beam} style={{ opacity: glow }}>
        <path d={`M90 34 L${90 - reach} 14 L${90 - reach} 54 Z`} />
        <path d={`M90 34 L${90 + reach} 14 L${90 + reach} 54 Z`} />
      </g>
      <path className={s.body} d="M78 108 L83 44 H97 L102 108 Z" />
      <path className={s.stripe} d="M81.5 63 H98.5 L99.7 78 H80.3 Z M79.3 92 H100.7 L102 108 H78 Z" />
      <rect className={s.lamp} x="82" y="28" width="16" height="14" rx="2" />
      <path className={s.stripe} d="M79 28 L90 17 L101 28 Z M79 42 H101 V46 H79 Z" />
      <path className={s.rock} d="M52 118 Q68 102 90 108 Q116 102 130 118 Z" />
    </svg>
  );
}