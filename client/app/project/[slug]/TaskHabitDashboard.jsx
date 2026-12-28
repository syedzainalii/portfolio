"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Anchor, Check, ChevronLeft, ChevronRight, Compass, Flame, Plus, Sparkles, Star, Timer, Trophy, Trash2, TowerControl, X,
} from "lucide-react";
import { useTaskHabit, fromKey, toKey, shift } from "./TaskHabitContext";
import s from "./Daymark.module.css";

const base = "/project/daymark";
const pages = [
  { key: "overview", label: "Harbour", href: `${base}/overview`, icon: Compass },
  { key: "todo", label: "Tasks", href: `${base}/todo`, icon: Sparkles },
  { key: "habit", label: "Habits", href: `${base}/habit`, icon: TowerControl },
  { key: "focus", label: "Focus", href: `${base}/focus`, icon: Timer },
  { key: "cove", label: "Cove", href: `${base}/cove`, icon: Trophy },
];

// Detail screens live in the URL hash, so the phone's back button works.
let openedHere = false;

function useDetail() {
  const [id, setId] = useState("");
  useEffect(() => {
    const sync = () => {
      setId(window.location.hash.slice(1));
      window.scrollTo(0, 0);
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  const close = () => {
    if (openedHere) {
      openedHere = false;
      window.history.back();
    } else {
      window.history.replaceState(window.history.state, "", window.location.pathname);
      setId("");
    }
  };

  return [id, close];
}

// The viewer's own clock (their time zone) decides the sky. No location access needed.
function useHour() {
  const [hour, setHour] = useState(null);
  useEffect(() => {
    const update = () => setHour(new Date().getHours());
    update();
    const timer = setInterval(update, 60_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return hour;
}

function phaseFor(hour) {
  if (hour === null) return undefined;
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 17) return "day";
  if (hour >= 17 && hour < 19) return "dusk";
  return "night";
}

function greetingFor(hour) {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";
  return "Good night";
}

export default function TaskHabitDashboard({ view = "overview" }) {
  const data = useTaskHabit();
  const hour = useHour();

  return (
    <article className={s.root} data-phase={phaseFor(hour)}>
      <Scene />
      <main className={s.page}>
        {!data.loaded ? (
          <p className={s.empty}>Casting off…</p>
        ) : view === "todo" ? (
          <Tasks data={data} />
        ) : view === "habit" ? (
          <Habits data={data} />
        ) : view === "focus" ? (
          <Focus data={data} />
        ) : view === "cove" ? (
          <Cove data={data} />
        ) : (
          <Overview data={data} greeting={greetingFor(hour)} />
        )}
      </main>

      <nav aria-label="Daymark pages" className={s.dock}>
        {pages.map(({ key, label, href, icon: Icon }) => (
          <Link key={key} href={href} aria-current={view === key ? "page" : undefined}>
            <Icon size={22} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </article>
  );
}

// Sun or moon, stars, and three layers of moving water behind everything.
function Scene() {
  const wave = "M0 60 Q 150 10 300 60 T 600 60 T 900 60 T 1200 60 T 1500 60 T 1800 60 T 2100 60 T 2400 60 V 200 H 0 Z";
  return (
    <div className={s.scene} aria-hidden="true">
      <div className={s.stars} />
      <div className={s.orb} />
      {[s.wave1, s.wave2, s.wave3].map((layer) => (
        <svg key={layer} className={`${s.wave} ${layer}`} viewBox="0 0 2400 200" preserveAspectRatio="none">
          <path d={wave} />
        </svg>
      ))}
    </div>
  );
}

function Header({ eyebrow, title, children }) {
  return (
    <header className={s.header}>
      <div>
        <p className={s.eyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
      </div>
      {children}
    </header>
  );
}

// A round porthole that fills with water as you make progress.
function Porthole({ done, total }) {
  const percent = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className={s.porthole} role="img" aria-label={`${percent}% complete`}>
      <i style={{ top: `${100 - percent}%` }} />
      <b>{percent}%</b>
    </div>
  );
}

/* ---------- Ship, gull and fireworks ---------- */

const ships = [
  { at: 0, name: "Dinghy" },
  { at: 30, name: "Cutter" },
  { at: 80, name: "Schooner" },
  { at: 150, name: "Galleon" },
];
const shipLevel = (miles) => ships.filter((x) => miles >= x.at).length - 1;

function Ship({ level, size = 44 }) {
  return (
    <svg className={s.ship} viewBox="0 0 64 56" style={{ width: size, height: size * 0.875 }} aria-hidden="true">
      <path className={s.mast} d="M31 6 V40" />
      <path className={s.sail} d="M33 10 Q52 22 50 36 H33 Z" />
      {level >= 1 && <path className={s.sail2} d="M29 16 L12 36 H29 Z" />}
      {level >= 2 && <path className={s.sail} d="M46 16 Q62 26 59 36 H52 Q54 26 46 16 Z" />}
      {level >= 3 && <path className={s.flag} d="M31 2 L44 6 L31 10 Z" />}
      <path className={s.hull} d="M6 40 H58 L49 52 H16 Z" />
    </svg>
  );
}

function Celebration() {
  return (
    <>
      <div className={s.fireworks} aria-hidden="true">
        {[0, 1, 2].map((b) => (
          <div key={b} className={s.burst}>
            {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ "--a": `${i * 30}deg` }} />)}
          </div>
        ))}
      </div>
      <div className={`${s.glass} ${s.gull}`} role="status">
        <svg viewBox="0 0 80 40" aria-hidden="true"><path d="M4 24 Q20 2 40 22 Q60 2 76 24 Q58 14 42 30 H38 Q22 14 4 24 Z" /></svg>
        <p><b>All lights lit, all buoys reached.</b> Your harbour gull is proud of today.</p>
      </div>
    </>
  );
}

/* ---------- Focus Voyage ---------- */

function Focus({ data }) {
  const { tasks, timer, arrived, startFocus, stopFocus, toggleTask } = data;
  const [minutes, setMinutes] = useState(25);
  const [taskId, setTaskId] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!timer) return;
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(tick);
  }, [timer]);

  const open = tasks.filter((t) => !t.done);
  const total = (timer?.minutes ?? minutes) * 60;
  const left = timer ? Math.min(total, Math.max(0, Math.ceil((timer.end - now) / 1000))) : total;
  const progress = 1 - left / total;
  const finishedTask = arrived && open.find((t) => t.id === arrived.taskId);

  const start = () => {
    const task = open.find((t) => t.id === taskId);
    startFocus(minutes, task?.id ?? null, task?.title ?? "Open sea");
  };

  return (
    <>
      <Header eyebrow={timer ? "Under way" : "One task at a time"} title="Focus Voyage" />
      <section className={`${s.glass} ${s.focus}`}>
        <b className={s.clock}>{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</b>
        <p>{timer ? timer.title : arrived ? "Land ho! Voyage complete." : "Choose a course and set sail."}</p>

        <div className={s.strait}>
          <span style={{ left: `calc(${progress * 100}% - ${progress * 56}px)` }}>
            <Ship level={shipLevel(data.miles)} size={56} />
          </span>
        </div>

        {timer ? (
          <button type="button" className={s.danger} onClick={stopFocus}><X size={18} /> Abandon voyage</button>
        ) : (
          <>
            <select aria-label="Task to focus on" value={taskId} onChange={(e) => setTaskId(e.target.value)}>
              <option value="">Open sea (no task)</option>
              {open.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
            <div className={s.chips}>
              {[15, 25, 45].map((m) => (
                <button key={m} type="button" aria-pressed={minutes === m} onClick={() => setMinutes(m)}>{m} min</button>
              ))}
            </div>
            <button type="button" className={s.primary} onClick={start}><Anchor size={18} /> Set sail</button>
            {finishedTask && (
              <button type="button" className={s.danger} onClick={() => toggleTask(finishedTask.id)}>
                <Check size={18} /> Mark “{finishedTask.title}” done
              </button>
            )}
          </>
        )}
      </section>
    </>
  );
}

/* ---------- Trophy Cove ---------- */

const islands = ["Gull Rock", "Coral Cay", "Palm Reach", "Lantern Isle", "Whale Point", "Treasure Atoll"];

function Cove({ data }) {
  const { miles, log, habits, today } = data;
  const level = shipLevel(miles);
  const next = ships[level + 1];

  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => {
    const day = shift(today, -n);
    const tasks = log.tasks.filter((t) => t.day === day).length;
    const lights = habits.filter((h) => h.days.has(day)).length;
    return { day, tasks, lights, total: tasks + lights };
  });
  const sum = (key) => week.reduce((n, d) => n + d[key], 0);
  const focus = log.focus.filter((f) => f.day >= week[0].day).reduce((n, f) => n + f.minutes, 0);
  const top = Math.max(1, ...week.map((d) => d.total));
  const bestDay = week.find((d) => d.total === top);
  const rank = (h) => week.filter((d) => h.days.has(d.day)).length;
  const strongest = [...habits].sort((a, b) => rank(b) - rank(a))[0];
  const name = (day) => fromKey(day).toLocaleDateString(undefined, { weekday: "short" });

  return (
    <>
      <Header eyebrow={`${miles} miles sailed`} title="Trophy Cove" />

      <section className={`${s.glass} ${s.shipCard}`}>
        <Ship level={level} size={120} />
        <h2>{ships[level].name}</h2>
        <p>{next ? `${next.at - miles} miles until the ${next.name}` : "Your fleet’s finest ship."}</p>
        <div className={s.meter}>
          <i style={{ width: next ? `${((miles - ships[level].at) / (next.at - ships[level].at)) * 100}%` : "100%" }} />
        </div>
        <small>Task 10 · big catch 20 · habit day 3 · 5 focus minutes 1</small>
      </section>

      <section className={s.glass}>
        <h2>Islands</h2>
        <ul className={s.islands}>
          {islands.map((island, i) => {
            const found = miles >= (i + 1) * 50;
            return (
              <li key={island} data-found={found}>
                <span>{found ? "🏝️" : "🌫️"}</span>
                <b>{found ? island : "Uncharted"}</b>
                <small>{(i + 1) * 50} miles</small>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={s.glass}>
        <h2>Last 7 days</h2>
        <div className={s.bars}>
          {week.map((d) => (
            <div key={d.day} aria-label={`${name(d.day)}: ${d.total}`}>
              <b>{d.total}</b>
              <i style={{ height: `${(d.total / top) * 90}px` }} />
              <small>{name(d.day)}</small>
            </div>
          ))}
        </div>
        <p>Tasks: {sum("tasks")} · Habit check-ins: {sum("lights")} · Focus minutes: {focus}</p>
        {sum("total") > 0 && <p>Best day: {name(bestDay.day)}</p>}
        {strongest && rank(strongest) > 0 && <p>Strongest habit: {strongest.icon} {strongest.name} ({rank(strongest)}/7)</p>}
      </section>
    </>
  );
}

/* ---------- The sailing route (overview and subtask pages) ---------- */

const ROW = 104;

function Voyage({ stops }) {
  const { miles } = useTaskHabit();
  const side = (i) => (i % 2 ? 76 : 24);
  const points = [{ x: 50, y: 40 }, ...stops.map((_, i) => ({ x: side(i), y: 80 + i * ROW + ROW / 2 }))];
  const height = 90 + stops.length * ROW;
  const route = points
    .map((p, i) => {
      if (!i) return `M ${p.x} ${p.y}`;
      const prev = points[i - 1];
      const mid = (prev.y + p.y) / 2;
      return `C ${prev.x} ${mid}, ${p.x} ${mid}, ${p.x} ${p.y}`;
    })
    .join(" ");
  const reached = stops.reduce((last, stop, i) => (stop.done ? i + 1 : last), 0);
  const boat = points[reached];

  return (
    <div className={s.voyage} style={{ height }}>
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" style={{ height }} aria-hidden="true">
        <path d={route} className={s.route} vectorEffect="non-scaling-stroke" />
      </svg>

      {stops.map((stop, i) => {
        const p = points[i + 1];
        const Label = stop.href ? Link : "div";
        return (
          <div key={stop.id}>
            <button
              type="button"
              className={s.buoy}
              aria-pressed={stop.done}
              aria-label={`${stop.done ? "Mark incomplete" : "Complete"}: ${stop.title}`}
              onClick={stop.onToggle}
              style={{ left: `${p.x}%`, top: p.y }}
            >
              {stop.done && <Check size={20} strokeWidth={3} />}
            </button>
            <Label
              {...(stop.href ? { href: stop.href } : {})}
              className={s.stopLabel}
              data-side={i % 2 ? "left" : "right"}
              style={{ top: p.y }}
            >
              <b>{stop.title}</b>
              {stop.note && <small>{stop.note}</small>}
            </Label>
          </div>
        );
      })}

      <span className={s.boat} style={{ left: `${boat.x}%`, top: boat.y - (reached ? 42 : 14) }} aria-hidden="true">
        <Ship level={shipLevel(miles)} />
      </span>
    </div>
  );
}

/* ---------- Overview ---------- */

function Overview({ data, greeting }) {
  const { tasks, habits, toggleTask, toggleHabit } = data;
  const done = tasks.filter((t) => t.done).length;

  const stops = tasks.map((t) => ({
    id: t.id,
    title: t.big ? `★ ${t.title}` : t.title,
    done: t.done,
    note: t.subtasks.length
      ? `${t.subtasks.filter((x) => x.done).length}/${t.subtasks.length} steps · open`
      : t.time,
    href: `${base}/todo#${t.id}`,
    onToggle: () => toggleTask(t.id),
  }));

  return (
    <>
      <Header
        eyebrow={new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
        title={greeting}
      >
        <Porthole done={done + habits.filter((h) => h.done).length} total={tasks.length + habits.length} />
      </Header>

      {tasks.length + habits.length > 0 && done === tasks.length && habits.every((h) => h.done) && <Celebration />}

      <div className={s.columns}>
        <section className={s.glass}>
          <h2>Today&apos;s voyage</h2>
          {stops.length ? <Voyage stops={stops} /> : <p className={s.empty}>Open water. Add a task to set sail.</p>}
        </section>

        <section className={s.glass}>
          <h2>Your lights</h2>
          <ul className={s.lights}>
            {habits.map((h) => (
              <li key={h.id}>
                <button type="button" aria-pressed={h.done} onClick={() => toggleHabit(h.id)}>
                  <Lighthouse streak={h.streak} lit={h.done} size={72} />
                  <b>{h.icon} {h.name}</b>
                  <small>{h.done ? `Lit · ${h.streak} day streak` : "Tap to light"}</small>
                </button>
              </li>
            ))}
          </ul>
          {!habits.length && <p className={s.empty}>No habits yet.</p>}
        </section>
      </div>
    </>
  );
}

/* ---------- Tasks: each task is a constellation ---------- */

function Tasks({ data }) {
  const [openId, close] = useDetail();
  const task = data.tasks.find((t) => t.id === openId);
  return task ? <TaskDetail key={task.id} task={task} data={data} close={close} /> : <TaskSky data={data} />;
}

function Constellation({ task }) {
  const stars = task.subtasks.length ? task.subtasks : [task];
  const seed = [...task.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  const points = stars.map((star, i) => ({
    x: stars.length === 1 ? 110 : 16 + (i * 188) / (stars.length - 1),
    y: 18 + ((seed + i * 37) % 46),
    lit: star.done,
  }));

  return (
    <svg viewBox="0 0 220 82" className={s.constellation} aria-hidden="true">
      {points.slice(1).map((p, i) => (
        <line key={i} x1={points[i].x} y1={points[i].y} x2={p.x} y2={p.y} data-lit={p.lit && points[i].lit} />
      ))}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.lit ? 6 : 4} data-lit={p.lit} style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
    </svg>
  );
}

function TaskSky({ data }) {
  const { tasks, categories, addTask, addCategory, deleteCategory } = data;
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [filter, setFilter] = useState("All");
  const [newCategory, setNewCategory] = useState(null);

  const chosen = categories.includes(category) ? category : categories[0];
  const visible = filter === "All" ? tasks : tasks.filter((t) => t.category === filter);

  const submit = (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    addTask(title, chosen, time);
    setTitle("");
    setTime("");
    setFilter("All");
  };

  const submitCategory = (event) => {
    event.preventDefault();
    const name = addCategory(newCategory);
    if (name) setCategory(name);
    setNewCategory(null);
  };

  const removeCategory = () => {
    if (!window.confirm(`Delete "${filter}"? Its tasks move to another category.`)) return;
    deleteCategory(filter);
    setFilter("All");
  };

  return (
    <>
      <Header eyebrow="Your constellations" title="Tasks" />

      <form onSubmit={submit} className={`${s.glass} ${s.form}`}>
        <input className={s.full} aria-label="Task name" placeholder="Name a new task…" value={title} onChange={(e) => setTitle(e.target.value)} />
        <select aria-label="Category" value={chosen} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input aria-label="Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        <button type="submit" className={s.primary}><Plus size={18} /> Add</button>
      </form>

      <div className={s.chips}>
        {["All", ...categories].map((c) => (
          <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>
        ))}
        {newCategory === null ? (
          <button type="button" className={s.dashed} onClick={() => setNewCategory("")}><Plus size={14} /> Category</button>
        ) : (
          <form onSubmit={submitCategory} className={s.inline}>
            <input autoFocus aria-label="Category name" placeholder="Category name" maxLength={24} value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
            <button type="submit" aria-label="Save category"><Check size={16} /></button>
            <button type="button" aria-label="Cancel" onClick={() => setNewCategory(null)}><X size={16} /></button>
          </form>
        )}
      </div>
      {filter !== "All" && categories.length > 1 && (
        <button type="button" className={s.link} onClick={removeCategory}>Delete “{filter}” category</button>
      )}

      <ul className={s.sky}>
        {visible.map((t) => (
          <li key={t.id}>
            <a href={`#${t.id}`} onClick={() => { openedHere = true; }} data-done={t.done}>
              <Constellation task={t} />
              <b>{t.big ? "★ " : ""}{t.title}</b>
              <small>
                {t.category} · {t.time}
                {t.subtasks.length > 0 && ` · ${t.subtasks.filter((x) => x.done).length}/${t.subtasks.length}`}
              </small>
            </a>
          </li>
        ))}
      </ul>
      {!visible.length && <p className={s.empty}>A clear sky. Nothing here yet.</p>}
    </>
  );
}

function TaskDetail({ task, data, close }) {
  const { toggleTask, toggleBig, deleteTask, addSubtask, toggleSubtask, deleteSubtask } = data;
  const [title, setTitle] = useState("");
  const done = task.subtasks.filter((x) => x.done).length;

  const submit = (event) => {
    event.preventDefault();
    addSubtask(task.id, title);
    setTitle("");
  };

  const remove = () => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    close();
    deleteTask(task.id);
  };

  return (
    <>
      <button type="button" className={s.back} onClick={close}><ChevronLeft size={18} /> All tasks</button>
      <Header eyebrow={`${task.category} · ${task.time}`} title={task.title}>
        <Porthole done={task.subtasks.length ? done : Number(task.done)} total={task.subtasks.length || 1} />
      </Header>

      <form onSubmit={submit} className={s.row}>
        <input aria-label="Subtask name" placeholder="Add a subtask…" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button type="submit" className={s.primary}><Plus size={18} /> Add</button>
      </form>

      {task.subtasks.length ? (
        <>
          <section className={s.glass}>
            <Voyage
              stops={task.subtasks.map((x) => ({
                id: x.id, title: x.title, done: x.done, onToggle: () => toggleSubtask(task.id, x.id),
              }))}
            />
          </section>
          <details className={`${s.glass} ${s.manage}`}>
            <summary>Remove subtasks</summary>
            <ul>
              {task.subtasks.map((x) => (
                <li key={x.id}>
                  <span>{x.title}</span>
                  <button type="button" className={s.icon} aria-label={`Delete ${x.title}`} onClick={() => deleteSubtask(task.id, x.id)}>
                    <Trash2 size={17} />
                  </button>
                </li>
              ))}
            </ul>
          </details>
        </>
      ) : (
        <p className={s.empty}>Break this task into steps and your boat will sail through them.</p>
      )}

      <div className={s.actions}>
        <button type="button" className={s.primary} onClick={() => toggleTask(task.id)}>
          <Anchor size={18} /> {task.done ? "Mark as not done" : "Complete task"}
        </button>
        <button type="button" className={s.danger} aria-pressed={Boolean(task.big)} disabled={task.done} onClick={() => toggleBig(task.id)}>
          <Star size={17} fill={task.big ? "currentColor" : "none"} /> {task.big ? "Big catch" : "Make big catch"}
        </button>
        <button type="button" className={s.danger} onClick={remove}><Trash2 size={17} /> Delete</button>
      </div>
    </>
  );
}

/* ---------- Habits ---------- */

function Habits({ data }) {
  const [openId, close] = useDetail();
  const habit = data.habits.find((h) => h.id === openId);
  return habit ? <HabitDetail key={habit.id} habit={habit} data={data} close={close} /> : <HabitList data={data} />;
}

function Lighthouse({ streak, lit, size = 96 }) {
  const reach = 24 + Math.min(streak, 14) * 4;
  return (
    <svg className={s.lighthouse} viewBox="0 0 180 120" style={{ width: size * 1.5, height: size }} aria-hidden="true">
      <g className={s.beam} style={{ opacity: lit ? 0.9 : streak ? 0.3 : 0 }}>
        <path d={`M90 34 L${90 - reach} 14 L${90 - reach} 54 Z`} />
        <path d={`M90 34 L${90 + reach} 14 L${90 + reach} 54 Z`} />
      </g>
      <path className={s.tower} d="M78 108 L83 44 H97 L102 108 Z" />
      <path className={s.stripe} d="M81.5 63 H98.5 L99.7 78 H80.3 Z M79.3 92 H100.7 L102 108 H78 Z M79 28 L90 17 L101 28 Z M79 42 H101 V46 H79 Z" />
      <rect className={s.lamp} data-lit={lit} x="82" y="28" width="16" height="14" rx="2" />
      <path className={s.rock} d="M52 118 Q68 102 90 108 Q116 102 130 118 Z" />
    </svg>
  );
}

// A slide switch: the knob sails across and the lamp lights up.
function LampSwitch({ on, name, onToggle }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={`Done today: ${name}`} className={s.lampSwitch} onClick={onToggle}>
      <span className={s.knob}>{on ? <Check size={22} strokeWidth={3} /> : <Flame size={22} />}</span>
      <span className={s.switchText}>{on ? "Lit for today" : "Light today's lamp"}</span>
    </button>
  );
}

function HabitList({ data }) {
  const { habits, today, addHabit, toggleHabit } = data;
  const [name, setName] = useState("");
  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => shift(today, -n));

  const submit = (event) => {
    event.preventDefault();
    addHabit(name);
    setName("");
  };

  return (
    <>
      <Header eyebrow="Keep them burning" title="Habits" />
      <form onSubmit={submit} className={s.row}>
        <input aria-label="Habit name" placeholder="Add a new habit…" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className={s.primary}><Plus size={18} /> Add</button>
      </form>

      <ul className={s.habits}>
        {habits.map((h) => (
          <li key={h.id} className={s.glass}>
            <a href={`#${h.id}`} onClick={() => { openedHere = true; }}>
              <Lighthouse streak={h.streak} lit={h.done} size={68} />
              <span>
                <b>{h.icon} {h.name}</b>
                <small>{h.streak} day streak · view history <ChevronRight size={14} /></small>
                <span className={s.week}>
                  {week.map((day) => (
                    <i key={day} data-state={h.days.has(day) ? "done" : h.sheltered.has(day) ? "storm" : day >= h.start && day < today ? "missed" : "none"} />
                  ))}
                </span>
              </span>
            </a>
            <LampSwitch on={h.done} name={h.name} onToggle={() => toggleHabit(h.id)} />
          </li>
        ))}
      </ul>
      {!habits.length && <p className={s.empty}>A dark coast. Add a habit to light it.</p>}
    </>
  );
}

function HabitDetail({ habit, data, close }) {
  const { today, toggleHabit, deleteHabit } = data;
  const [month, setMonth] = useState(() => today.slice(0, 7));
  const first = fromKey(`${month}-01`);
  const year = first.getFullYear();
  const index = first.getMonth();
  const length = new Date(year, index + 1, 0).getDate();
  const blanks = (first.getDay() + 6) % 7; // weeks start on Monday
  const days = Array.from({ length }, (_, i) => toKey(new Date(year, index, i + 1)));

  const state = (day) => {
    if (habit.days.has(day)) return "done";
    if (habit.sheltered.has(day)) return "storm";
    if (day > today) return "future";
    if (day === today) return "today";
    return day >= habit.start ? "missed" : "none";
  };
  const count = (kind) => days.filter((d) => state(d) === kind).length;
  const move = (n) => setMonth(toKey(new Date(year, index + n, 1)).slice(0, 7));

  const remove = () => {
    if (!window.confirm(`Delete "${habit.name}" and its history?`)) return;
    close();
    deleteHabit(habit.id);
  };

  return (
    <>
      <button type="button" className={s.back} onClick={close}><ChevronLeft size={18} /> All habits</button>
      <Header eyebrow="Ship's log" title={`${habit.icon} ${habit.name}`} />

      <section className={`${s.glass} ${s.hero}`}>
        <Lighthouse streak={habit.streak} lit={habit.done} size={130} />
        <dl>
          <div><dt>Current streak</dt><dd>{habit.streak}</dd></div>
          <div><dt>Best streak</dt><dd>{habit.best}</dd></div>
          <div><dt>Done this month</dt><dd>{count("done")}</dd></div>
          <div><dt>Missed this month</dt><dd>{count("missed")}</dd></div>
        </dl>
      </section>

      <section className={s.glass}>
        <div className={s.month}>
          <button type="button" className={s.icon} aria-label="Previous month" onClick={() => move(-1)}><ChevronLeft /></button>
          <h2>{first.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</h2>
          <button type="button" className={s.icon} aria-label="Next month" disabled={month >= today.slice(0, 7)} onClick={() => move(1)}><ChevronRight /></button>
        </div>
        <div className={s.calendar}>
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <small key={i}>{d}</small>)}
          {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
          {days.map((day, i) => (
            <button
              key={day}
              type="button"
              data-state={state(day)}
              data-today={day === today}
              disabled={day > today}
              aria-pressed={habit.days.has(day)}
              aria-label={`${day}: ${state(day)}`}
              onClick={() => toggleHabit(habit.id, day)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <p className={s.legend}><i data-state="done" /> Done <i data-state="missed" /> Missed <i data-state="storm" /> Storm shelter · tap a day to correct it</p>
      </section>

      <div className={s.actions}>
        <LampSwitch on={habit.done} name={habit.name} onToggle={() => toggleHabit(habit.id)} />
        <button type="button" className={s.danger} onClick={remove}><Trash2 size={17} /> Delete</button>
      </div>
    </>
  );
}