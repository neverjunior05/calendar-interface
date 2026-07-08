import { useEffect, useMemo, useRef, useState } from "react";

type ViewMode = "month" | "week" | "day";
type CategoryKey = "work" | "personal" | "focus" | "travel";

type CalendarEvent = {
  id: number;
  title: string;
  start: Date;
  end: Date;
  category: CategoryKey;
  location?: string;
};

type DraftEvent = {
  date: Date;
  startMinutes: number;
  endMinutes: number;
  category: CategoryKey;
};

const categories: Record<CategoryKey, { label: string; color: string; soft: string; dot: string }> = {
  work: {
    label: "Work",
    color: "bg-blue-600 text-white border-blue-700",
    soft: "bg-blue-50 text-blue-700 border-blue-100",
    dot: "bg-blue-600",
  },
  personal: {
    label: "Personal",
    color: "bg-emerald-600 text-white border-emerald-700",
    soft: "bg-emerald-50 text-emerald-700 border-emerald-100",
    dot: "bg-emerald-600",
  },
  focus: {
    label: "Focus",
    color: "bg-violet-600 text-white border-violet-700",
    soft: "bg-violet-50 text-violet-700 border-violet-100",
    dot: "bg-violet-600",
  },
  travel: {
    label: "Travel",
    color: "bg-amber-500 text-white border-amber-600",
    soft: "bg-amber-50 text-amber-800 border-amber-100",
    dot: "bg-amber-500",
  },
};

const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const startHour = 7;
const endHour = 21;
const hourHeight = 64;
const totalMinutes = (endHour - startHour) * 60;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function addMinutes(date: Date, minutes: number) {
  const next = new Date(date);
  next.setMinutes(next.getMinutes() + minutes);
  return next;
}

function startOfWeek(date: Date) {
  return addDays(startOfDay(date), -date.getDay());
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatRange(start: Date, end: Date) {
  return `${formatTime(start)} - ${formatTime(end)}`;
}

function minutesFromStartOfGrid(date: Date) {
  return date.getHours() * 60 + date.getMinutes() - startHour * 60;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function roundToQuarter(minutes: number) {
  return Math.round(minutes / 15) * 15;
}

function eventsForDay(events: CalendarEvent[], day: Date) {
  return events
    .filter((event) => isSameDay(event.start, day))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

function eventTop(event: CalendarEvent) {
  return (clamp(minutesFromStartOfGrid(event.start), 0, totalMinutes) / 60) * hourHeight;
}

function eventHeight(event: CalendarEvent) {
  const minutes = clamp(minutesFromStartOfGrid(event.end), 0, totalMinutes) - clamp(minutesFromStartOfGrid(event.start), 0, totalMinutes);
  return Math.max((minutes / 60) * hourHeight, 28);
}

function createDateAt(base: Date, hour: number, minute = 0) {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate(), hour, minute);
}

function makeSampleEvents(today: Date): CalendarEvent[] {
  const weekStart = startOfWeek(today);
  const tomorrow = addDays(today, 1);

  return [
    {
      id: 1,
      title: "Product sync",
      start: createDateAt(today, 9, 30),
      end: createDateAt(today, 10, 30),
      category: "work",
      location: "Meet room 3",
    },
    {
      id: 2,
      title: "Design review",
      start: createDateAt(today, 13),
      end: createDateAt(today, 14, 15),
      category: "focus",
    },
    {
      id: 3,
      title: "Dinner with Maya",
      start: createDateAt(today, 18, 30),
      end: createDateAt(today, 20),
      category: "personal",
    },
    {
      id: 4,
      title: "Weekly planning",
      start: createDateAt(addDays(weekStart, 1), 11),
      end: createDateAt(addDays(weekStart, 1), 12),
      category: "work",
    },
    {
      id: 5,
      title: "Deep work block",
      start: createDateAt(addDays(weekStart, 2), 14),
      end: createDateAt(addDays(weekStart, 2), 16, 30),
      category: "focus",
    },
    {
      id: 6,
      title: "Flight to Austin",
      start: createDateAt(tomorrow, 8),
      end: createDateAt(tomorrow, 11, 15),
      category: "travel",
      location: "Gate B18",
    },
    {
      id: 7,
      title: "Gym",
      start: createDateAt(addDays(today, -2), 17),
      end: createDateAt(addDays(today, -2), 18),
      category: "personal",
    },
    {
      id: 8,
      title: "Roadmap checkpoint",
      start: createDateAt(addDays(weekStart, 5), 10),
      end: createDateAt(addDays(weekStart, 5), 11, 30),
      category: "work",
    },
    {
      id: 9,
      title: "Quiet writing",
      start: createDateAt(addDays(today, 6), 15),
      end: createDateAt(addDays(today, 6), 17),
      category: "focus",
    },
  ];
}

function CalendarIcon() {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export default function App() {
  const today = useMemo(() => new Date(), []);
  const [view, setView] = useState<ViewMode>("week");
  const [anchorDate, setAnchorDate] = useState(startOfDay(today));
  const [events, setEvents] = useState<CalendarEvent[]>(() => makeSampleEvents(today));
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("work");
  const [draft, setDraft] = useState<DraftEvent | null>(null);
  const dragRef = useRef<{ rect: DOMRect; date: Date } | null>(null);

  const visibleDays = useMemo(() => {
    if (view === "day") return [startOfDay(anchorDate)];
    const weekStart = startOfWeek(anchorDate);
    return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  }, [anchorDate, view]);

  const monthDays = useMemo(() => {
    const monthStart = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1);
    const gridStart = startOfWeek(monthStart);
    return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
  }, [anchorDate]);

  const title = useMemo(() => {
    if (view === "month") return `${monthNames[anchorDate.getMonth()]} ${anchorDate.getFullYear()}`;
    if (view === "day") {
      return anchorDate.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
    }
    const start = startOfWeek(anchorDate);
    const end = addDays(start, 6);
    return `${start.toLocaleDateString([], { month: "short", day: "numeric" })} - ${end.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;
  }, [anchorDate, view]);

  useEffect(() => {
    if (!draft) return;

    const handleMove = (event: PointerEvent) => {
      if (!dragRef.current) return;
      const relativeY = event.clientY - dragRef.current.rect.top;
      const minutes = roundToQuarter(clamp((relativeY / hourHeight) * 60, 0, totalMinutes));
      setDraft((current) => {
        if (!current) return current;
        const startMinutes = Math.min(current.startMinutes, minutes);
        const endMinutes = Math.max(current.startMinutes + 30, minutes);
        return { ...current, startMinutes, endMinutes: clamp(endMinutes, 30, totalMinutes) };
      });
    };

    const handleUp = () => {
      setDraft((current) => {
        if (!current) return current;
        const start = addMinutes(createDateAt(current.date, startHour), current.startMinutes);
        const end = addMinutes(createDateAt(current.date, startHour), current.endMinutes);
        setEvents((allEvents) => [
          ...allEvents,
          {
            id: Date.now(),
            title: `${categories[current.category].label} block`,
            start,
            end,
            category: current.category,
          },
        ]);
        return null;
      });
      dragRef.current = null;
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp, { once: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [draft]);

  const goPrevious = () => {
    if (view === "month") setAnchorDate(new Date(anchorDate.getFullYear(), anchorDate.getMonth() - 1, 1));
    if (view === "week") setAnchorDate(addDays(anchorDate, -7));
    if (view === "day") setAnchorDate(addDays(anchorDate, -1));
  };

  const goNext = () => {
    if (view === "month") setAnchorDate(new Date(anchorDate.getFullYear(), anchorDate.getMonth() + 1, 1));
    if (view === "week") setAnchorDate(addDays(anchorDate, 7));
    if (view === "day") setAnchorDate(addDays(anchorDate, 1));
  };

  const createQuickEvent = () => {
    const start = createDateAt(anchorDate, Math.max(today.getHours() + 1, 9));
    setEvents((allEvents) => [
      ...allEvents,
      {
        id: Date.now(),
        title: `${categories[activeCategory].label} block`,
        start,
        end: addMinutes(start, 60),
        category: activeCategory,
      },
    ]);
    setView("day");
  };

  const startDragCreate = (date: Date, event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("[data-event-block]")) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relativeY = event.clientY - rect.top;
    const startMinutes = roundToQuarter(clamp((relativeY / hourHeight) * 60, 0, totalMinutes - 30));
    dragRef.current = { rect, date };
    setDraft({ date, startMinutes, endMinutes: startMinutes + 60, category: activeCategory });
  };

  const addMonthEvent = (date: Date) => {
    const start = createDateAt(date, 10);
    setEvents((allEvents) => [
      ...allEvents,
      {
        id: Date.now(),
        title: `${categories[activeCategory].label} block`,
        start,
        end: addMinutes(start, 60),
        category: activeCategory,
      },
    ]);
  };

  return (
    <main className="min-h-screen bg-[#f8fafd] text-slate-900">
      <div className="flex min-h-screen flex-col">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
          <div className="mr-auto flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <CalendarIcon />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Calendar</h1>
              <p className="text-xs text-slate-500">Month, week, day and drag-to-create scheduling</p>
            </div>
          </div>

          <button
            onClick={createQuickEvent}
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            <PlusIcon />
            Create
          </button>

          <div className="flex items-center overflow-hidden rounded-full border border-slate-200 bg-white text-sm shadow-sm">
            <button onClick={goPrevious} className="px-3 py-2 text-slate-600 transition hover:bg-slate-50" aria-label="Previous">
              Prev
            </button>
            <button
              onClick={() => setAnchorDate(startOfDay(today))}
              className="border-x border-slate-200 px-4 py-2 font-medium transition hover:bg-slate-50"
            >
              Today
            </button>
            <button onClick={goNext} className="px-3 py-2 text-slate-600 transition hover:bg-slate-50" aria-label="Next">
              Next
            </button>
          </div>

          <div className="flex rounded-full border border-slate-200 bg-slate-50 p-1 text-sm font-medium">
            {(["month", "week", "day"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setView(mode)}
                className={`rounded-full px-4 py-1.5 capitalize transition ${
                  view === mode ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </header>

        <section className="grid flex-1 overflow-hidden lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="hidden border-r border-slate-200 bg-white p-5 lg:block">
            <div className="space-y-6">
              <div>
                <p className="text-sm font-medium text-slate-500">Selected category</p>
                <div className="mt-3 space-y-2">
                  {(Object.keys(categories) as CategoryKey[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => setActiveCategory(key)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                        activeCategory === key ? "border-blue-200 bg-blue-50" : "border-transparent hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className={`h-3 w-3 rounded-full ${categories[key].dot}`} />
                        {categories[key].label}
                      </span>
                      <span className="text-xs text-slate-400">{events.filter((event) => event.category === key).length}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm font-semibold">Drag to create</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  In week or day view, drag down any empty time column to place a new color-coded event.
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-500">Upcoming today</p>
                <div className="mt-3 space-y-3">
                  {eventsForDay(events, today).slice(0, 4).map((event) => (
                    <div key={event.id} className="flex gap-3 text-sm">
                      <span className={`mt-1 h-2.5 w-2.5 rounded-full ${categories[event.category].dot}`} />
                      <div>
                        <p className="font-medium">{event.title}</p>
                        <p className="text-xs text-slate-500">{formatRange(event.start, event.end)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <div className="flex min-w-0 flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 lg:px-6">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
                <p className="text-sm text-slate-500">
                  {view === "month" ? "Click a day to add a sample event." : "Drag on the timeline to create an event."}
                </p>
              </div>
              <div className="hidden items-center gap-2 sm:flex">
                {(Object.keys(categories) as CategoryKey[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => setActiveCategory(key)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      activeCategory === key ? categories[key].soft : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {categories[key].label}
                  </button>
                ))}
              </div>
            </div>

            {view === "month" ? (
              <MonthView
                anchorDate={anchorDate}
                days={monthDays}
                events={events}
                today={today}
                onAddEvent={addMonthEvent}
                onOpenDay={(date) => {
                  setAnchorDate(date);
                  setView("day");
                }}
              />
            ) : (
              <TimeGridView days={visibleDays} events={events} today={today} draft={draft} onStartDrag={startDragCreate} />
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function MonthView({
  anchorDate,
  days,
  events,
  today,
  onAddEvent,
  onOpenDay,
}: {
  anchorDate: Date;
  days: Date[];
  events: CalendarEvent[];
  today: Date;
  onAddEvent: (date: Date) => void;
  onOpenDay: (date: Date) => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
      <div className="grid grid-cols-7 border-b border-slate-200 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
        {dayLabels.map((label) => (
          <div key={label} className="py-3">
            {label}
          </div>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-7 grid-rows-6 overflow-auto">
        {days.map((day) => {
          const dayEvents = eventsForDay(events, day);
          const muted = !isSameMonth(day, anchorDate);
          const current = isSameDay(day, today);
          return (
            <div
              key={dateKey(day)}
              className={`min-h-32 border-b border-r border-slate-200 p-2 transition hover:bg-blue-50/40 ${muted ? "bg-slate-50 text-slate-400" : "bg-white"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => onOpenDay(day)}
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition hover:bg-white ${
                    current ? "bg-blue-600 text-white" : "text-inherit"
                  }`}
                >
                  {day.getDate()}
                </button>
                <button
                  onClick={() => onAddEvent(day)}
                  className="rounded-full px-2 py-1 text-xs font-medium text-slate-400 transition hover:bg-white hover:text-blue-600"
                >
                  Add
                </button>
              </div>

              <div className="mt-2 space-y-1">
                {dayEvents.slice(0, 3).map((event) => (
                  <div
                    key={event.id}
                    data-event-block
                    className={`truncate rounded-md border px-2 py-1 text-xs font-medium ${categories[event.category].soft}`}
                    title={`${event.title}, ${formatRange(event.start, event.end)}`}
                  >
                    <span className="mr-1 text-[10px]">{formatTime(event.start)}</span>
                    {event.title}
                  </div>
                ))}
                {dayEvents.length > 3 && <p className="px-1 text-xs text-slate-400">+{dayEvents.length - 3} more</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TimeGridView({
  days,
  events,
  today,
  draft,
  onStartDrag,
}: {
  days: Date[];
  events: CalendarEvent[];
  today: Date;
  draft: DraftEvent | null;
  onStartDrag: (date: Date, event: React.PointerEvent<HTMLDivElement>) => void;
}) {
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, index) => startHour + index);
  const now = new Date();
  const currentTop = (minutesFromStartOfGrid(now) / 60) * hourHeight;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
      <div className="grid border-b border-slate-200 bg-white" style={{ gridTemplateColumns: `72px repeat(${days.length}, minmax(130px, 1fr))` }}>
        <div />
        {days.map((day) => {
          const current = isSameDay(day, today);
          return (
            <div key={dateKey(day)} className="border-l border-slate-200 px-3 py-3 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{dayLabels[day.getDay()]}</p>
              <p
                className={`mx-auto mt-1 flex h-9 w-9 items-center justify-center rounded-full text-lg font-semibold ${
                  current ? "bg-blue-600 text-white" : "text-slate-800"
                }`}
              >
                {day.getDate()}
              </p>
            </div>
          );
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <div className="grid min-w-[760px]" style={{ gridTemplateColumns: `72px repeat(${days.length}, minmax(130px, 1fr))` }}>
          <div className="relative border-r border-slate-200 bg-white" style={{ height: totalMinutes * (hourHeight / 60) }}>
            {hours.slice(0, -1).map((hour) => (
              <div key={hour} className="relative border-b border-slate-100 text-right" style={{ height: hourHeight }}>
                <span className="absolute -top-2 right-3 bg-white px-1 text-xs text-slate-400">
                  {hour === 12 ? "12 PM" : hour > 12 ? `${hour - 12} PM` : `${hour} AM`}
                </span>
              </div>
            ))}
          </div>

          {days.map((day) => {
            const dayEvents = eventsForDay(events, day);
            const current = isSameDay(day, today);
            return (
              <div
                key={dateKey(day)}
                className="relative touch-none border-r border-slate-200 bg-white"
                style={{ height: totalMinutes * (hourHeight / 60) }}
                onPointerDown={(event) => onStartDrag(day, event)}
              >
                {hours.slice(0, -1).map((hour) => (
                  <div key={hour} className="border-b border-slate-100" style={{ height: hourHeight }} />
                ))}

                {current && currentTop >= 0 && currentTop <= totalMinutes * (hourHeight / 60) && (
                  <div className="pointer-events-none absolute left-0 right-0 z-20" style={{ top: currentTop }}>
                    <div className="h-px bg-red-500" />
                    <div className="absolute -left-1 -top-1.5 h-3 w-3 rounded-full bg-red-500" />
                  </div>
                )}

                {dayEvents.map((event) => (
                  <div
                    key={event.id}
                    data-event-block
                    className={`absolute left-2 right-2 z-10 overflow-hidden rounded-lg border p-2 text-xs shadow-sm ${categories[event.category].color}`}
                    style={{ top: eventTop(event), height: eventHeight(event) }}
                  >
                    <p className="font-semibold leading-tight">{event.title}</p>
                    <p className="mt-1 opacity-90">{formatRange(event.start, event.end)}</p>
                    {event.location && <p className="mt-1 truncate opacity-80">{event.location}</p>}
                  </div>
                ))}

                {draft && isSameDay(draft.date, day) && (
                  <div
                    className={`pointer-events-none absolute left-2 right-2 z-30 rounded-lg border border-dashed p-2 text-xs shadow-lg ${categories[draft.category].soft}`}
                    style={{ top: (draft.startMinutes / 60) * hourHeight, height: ((draft.endMinutes - draft.startMinutes) / 60) * hourHeight }}
                  >
                    <p className="font-semibold">New {categories[draft.category].label} event</p>
                    <p>
                      {formatTime(addMinutes(createDateAt(draft.date, startHour), draft.startMinutes))} - {formatTime(addMinutes(createDateAt(draft.date, startHour), draft.endMinutes))}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}