import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Lightbulb,
  Mail,
  Maximize2,
  Minimize2,
  Star
} from 'lucide-react';
import { TODAY, buildJiraUrl, daysBetween, getAssigneeName, getQuadrant } from '../lib/helpers';
import type { Person, Ritual, Task, TaskStatus, ThemeClasses } from '../types';

function statusPillClasses(status: TaskStatus, isDark: boolean): string {
  switch (status) {
    case 'in_progress':
      return isDark
        ? 'bg-blue-950/60 border-blue-800/80 text-blue-300'
        : 'bg-blue-50 border-blue-200 text-blue-700';
    case 'waiting_on':
      return isDark
        ? 'bg-amber-950/60 border-amber-800/80 text-amber-300'
        : 'bg-amber-50 border-amber-200 text-amber-800';
    case 'on_hold':
      return isDark
        ? 'bg-orange-950/60 border-orange-800/80 text-orange-300'
        : 'bg-orange-50 border-orange-200 text-orange-700';
    case 'backlog':
      return isDark
        ? 'bg-zinc-800 border-zinc-700 text-zinc-300'
        : 'bg-zinc-100 border-zinc-300 text-zinc-600';
    default:
      return isDark
        ? 'bg-zinc-900 border-zinc-700/80 text-zinc-300'
        : 'bg-zinc-50 border-zinc-200 text-zinc-700';
  }
}

function InlineStatusSelect({
  task,
  isDark,
  onStatusChange,
  onComplete
}: {
  task: Task;
  isDark: boolean;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onComplete: (taskId: string) => void;
}) {
  return (
    <select
      aria-label={`Change status for ${task.id}`}
      value={task.status}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onChange={(e) => {
        e.stopPropagation();
        const next = e.target.value as TaskStatus;
        if (next === 'done') {
          onComplete(task.id);
        } else if (next !== task.status) {
          onStatusChange(task.id, next);
        }
      }}
      title="Change status (auto-logs to Update History)"
      className={`h-[22px] px-1.5 rounded text-[10px] font-medium border outline-none cursor-pointer whitespace-nowrap transition-colors ${statusPillClasses(task.status, isDark)}`}
    >
      <option value="todo">To Do</option>
      <option value="in_progress">Doing</option>
      <option value="waiting_on">Waiting</option>
      <option value="on_hold">On Hold</option>
      <option value="backlog">Backlog</option>
      <option value="done">Done…</option>
    </select>
  );
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatShortDueDate(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const m = Number(parts[1]) - 1;
  const d = Number(parts[2]);
  if (m < 0 || m > 11 || Number.isNaN(d)) return iso;
  return `${SHORT_MONTHS[m]} ${d}`;
}

function PeopleFilterSegment({
  people,
  tasks,
  selected,
  onSelect,
  isDark,
  theme,
  rounded = 'md'
}: {
  people: Person[];
  tasks: Task[];
  selected: string;
  onSelect: (id: string) => void;
  isDark: boolean;
  theme: ThemeClasses;
  rounded?: 'md' | 'full';
}) {
  const activePeople = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of tasks) {
      if (t.assignee && t.assignee !== 'me') {
        counts.set(t.assignee, (counts.get(t.assignee) || 0) + 1);
      }
    }
    return people
      .map((p) => ({ person: p, count: counts.get(p.slug) || 0 }))
      .filter((entry) => entry.count > 0)
      .sort((a, b) => b.count - a.count || a.person.name.localeCompare(b.person.name));
  }, [people, tasks]);

  if (activePeople.length === 0) return null;

  const isPersonSelected = activePeople.some((e) => e.person.slug === selected);
  const pillRadius = rounded === 'full' ? 'rounded-full text-xs' : 'rounded-md text-[11px]';

  // Auto-collapse into a single compact dropdown when 5+ people have active tasks (scales cleanly to 30+ reports)
  if (activePeople.length > 4) {
    return (
      <select
        aria-label="Filter by person"
        value={isPersonSelected ? selected : ''}
        onChange={(e) => onSelect(e.target.value || 'all')}
        className={`h-[26px] px-2 font-medium border outline-none cursor-pointer whitespace-nowrap transition-colors ${pillRadius} ${
          isPersonSelected
            ? isDark
              ? 'bg-amber-400/90 text-zinc-950 border-amber-400'
              : 'bg-zinc-900 text-white border-zinc-900'
            : theme.btnOutline
        }`}
      >
        <option value="">Person ({activePeople.length})</option>
        {activePeople.map(({ person, count }) => (
          <option key={person.slug} value={person.slug}>
            {person.name.split(' ')[0]} ({count})
          </option>
        ))}
      </select>
    );
  }

  return (
    <>
      {activePeople.map(({ person }) => {
        const active = selected === person.slug;
        return (
          <button
            key={person.slug}
            type="button"
            onClick={() => onSelect(person.slug)}
            className={`px-2.5 py-1 font-medium border transition-colors ${pillRadius} ${
              active
                ? isDark
                  ? 'bg-amber-400/90 text-zinc-950 border-amber-400'
                  : 'bg-zinc-900 text-white border-zinc-900'
                : theme.btnOutline
            }`}
          >
            {person.name.split(' ')[0]}
          </button>
        );
      })}
    </>
  );
}

// SCREEN 1: TODAY
// ============================================================================

export function TodayScreen({
  theme,
  isDark,
  myDayTasks,
  overdueTasks,
  overduePeople,
  activeIdeasCount,
  jiraBaseUrl,
  people,
  rituals,
  onOpenTask,
  onCompleteTask,
  onQuickStatusChange,
  onUnpinTask,
  onGoToPerson,
  onGoToRituals,
  onGoToMatrix,
  onGoToIdeas
}: {
  theme: ThemeClasses;
  isDark: boolean;
  myDayTasks: Task[];
  overdueTasks: Task[];
  overduePeople: Person[];
  activeIdeasCount: number;
  jiraBaseUrl: string;
  people: Person[];
  rituals: Ritual[];
  onOpenTask: (id: string) => void;
  onCompleteTask: (id: string) => void;
  onQuickStatusChange: (taskId: string, status: TaskStatus) => void;
  onUnpinTask: (id: string) => void;
  onGoToPerson: (slug: string) => void;
  onGoToRituals: () => void;
  onGoToMatrix: () => void;
  onGoToIdeas: () => void;
}) {
  const [todayFilter, setTodayFilter] = useState<string>('me');

  const todayFilterTabs = useMemo(
    () => [
      { id: 'me', label: 'Me' },
      { id: 'all', label: 'All' },
      { id: 'email', label: 'Email Replies' }
    ],
    []
  );

  const visibleMyDayTasks = useMemo(() => {
    if (todayFilter === 'all') return myDayTasks;
    if (todayFilter === 'me') return myDayTasks.filter((t) => t.assignee === 'me');
    if (todayFilter === 'email') return myDayTasks.filter((t) => t.type === 'email_reply');
    return myDayTasks.filter((t) => t.assignee === todayFilter);
  }, [myDayTasks, todayFilter]);

  return (
    <div className="space-y-6">
      {(overdueTasks.length > 0 || overduePeople.length > 0) && (
        <div className="space-y-2">
          <div className={`text-xs font-semibold uppercase tracking-wider ${theme.muted}`}>Needs Attention</div>
          <div className="flex flex-wrap gap-2.5">
            {overdueTasks.map((t) => (
              <button
                key={t.id}
                onClick={() => onOpenTask(t.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  isDark
                    ? 'bg-rose-950/40 border-rose-900/60 text-rose-300 hover:bg-rose-950/70'
                    : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100/80'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Overdue ({t.dueDate}): <strong>{t.id}</strong> — {t.title}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
              </button>
            ))}
            {overduePeople.map((p) => (
              <button
                key={p.slug}
                onClick={() => onGoToPerson(p.slug)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  isDark
                    ? 'bg-amber-950/40 border-amber-900/60 text-amber-300 hover:bg-amber-950/70'
                    : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100/80'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>
                  1-on-1 overdue ({daysBetween(p.lastMet, TODAY)}d ago): <strong>{p.name}</strong>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* My Day */}
      <div className={`rounded-xl border overflow-hidden ${theme.card}`}>
        <div className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${theme.border}`}>
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500/20" />
            <h2 className="text-sm font-semibold">My Day</h2>
            <span className={`text-xs ${theme.muted}`}>
              ({visibleMyDayTasks.length}
              {todayFilter !== 'all' ? ` of ${myDayTasks.length}` : ''} pinned)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onGoToIdeas}
              className={`text-xs font-medium flex items-center gap-1 ${theme.muted} hover:underline`}
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> {activeIdeasCount} active ideas
            </button>
            <button
              onClick={onGoToMatrix}
              className={`text-xs font-medium flex items-center gap-1 ${theme.muted} hover:underline`}
            >
              Pick from Matrix <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className={`px-5 py-2 border-b flex flex-wrap items-center gap-1.5 ${theme.border} ${theme.subtleBg}`}>
          {todayFilterTabs.map((tab) => {
            const active = todayFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTodayFilter(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                  active
                    ? isDark
                      ? 'bg-amber-400/90 text-zinc-950 border-amber-400'
                      : 'bg-zinc-900 text-white border-zinc-900'
                    : theme.btnOutline
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          <PeopleFilterSegment
            people={people}
            tasks={myDayTasks}
            selected={todayFilter}
            onSelect={setTodayFilter}
            isDark={isDark}
            theme={theme}
            rounded="md"
          />
        </div>

        <div className={`divide-y ${isDark ? 'divide-zinc-800/80' : 'divide-zinc-100'}`}>
          {visibleMyDayTasks.length === 0 ? (
            <div className={`p-8 text-center text-sm ${theme.muted}`}>
              {myDayTasks.length === 0
                ? 'All My Day items are clear. Pull priorities from the Eisenhower Matrix.'
                : 'No My Day tasks match this filter. Try switching to All.'}
            </div>
          ) : (
            visibleMyDayTasks.map((task) => (
              <div
                key={task.id}
                className={`px-5 py-3.5 flex items-center justify-between gap-4 transition-colors ${
                  isDark ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50/90'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    onClick={() => onCompleteTask(task.id)}
                    className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      isDark
                        ? 'border-zinc-600 hover:border-emerald-400 hover:bg-emerald-500/10'
                        : 'border-zinc-300 hover:border-emerald-600 hover:bg-emerald-50'
                    }`}
                    title="Mark Done & Add Feedback"
                  >
                    <Check className="w-3 h-3 opacity-0 hover:opacity-100 text-emerald-500" />
                  </button>
                  <div onClick={() => onOpenTask(task.id)} className="min-w-0 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-mono ${theme.muted}`}>{task.id}</span>
                      <span className="text-sm font-medium truncate">{task.title}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <QuadrantBadge q={getQuadrant(task)} isDark={isDark} />
                      {task.type === 'email_reply' && (
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium border ${
                            isDark
                              ? 'bg-sky-950/50 border-sky-900 text-sky-300'
                              : 'bg-sky-50 border-sky-200 text-sky-700'
                          }`}
                        >
                          <Mail className="w-2.5 h-2.5" /> Email Reply
                        </span>
                      )}
                      <span className={`text-[11px] px-1.5 py-0.5 rounded ${theme.subtleBg} ${theme.muted}`}>
                        @{getAssigneeName(task.assignee, people)}
                      </span>
                      {task.jiraId && (() => {
                        const url = buildJiraUrl(jiraBaseUrl, task.jiraId);
                        return url ? (
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className={`inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                              isDark
                                ? 'bg-indigo-950/50 border-indigo-900 text-indigo-300 hover:bg-indigo-950'
                                : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                            }`}
                          >
                            {task.jiraId} <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ) : (
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${theme.subtleBg} ${theme.muted}`}>
                            {task.jiraId}
                          </span>
                        );
                      })()}
                      {task.dueDate && (
                        <span className={`text-[11px] ${task.dueDate < TODAY ? 'text-rose-500 font-medium' : theme.muted}`}>
                          Due {task.dueDate}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <InlineStatusSelect
                    task={task}
                    isDark={isDark}
                    onStatusChange={onQuickStatusChange}
                    onComplete={onCompleteTask}
                  />
                  <button
                    onClick={() => onUnpinTask(task.id)}
                    title="Unpin from My Day"
                    className={`p-1.5 rounded-md border transition-colors ${theme.btnOutline} text-amber-500`}
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-500/30" />
                  </button>
                  <button
                    onClick={() => onOpenTask(task.id)}
                    className={`px-2.5 py-1 rounded-md text-xs border transition-colors ${theme.btnOutline}`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onCompleteTask(task.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${theme.btnPrimary}`}
                  >
                    Done
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Rituals Strip */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className={`text-xs font-semibold uppercase tracking-wider ${theme.muted}`}>Habit Rituals</div>
          <button onClick={onGoToRituals} className={`text-xs font-medium ${theme.muted} hover:underline`}>
            Open Checklists →
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {rituals.map((r) => {
            const doneSteps = r.steps.filter((s) => s.done).length;
            return (
              <button
                key={r.id}
                onClick={onGoToRituals}
                className={`text-left p-4 rounded-xl border transition-all ${theme.card} ${theme.cardHover}`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold">{r.title}</span>
                  {r.completed ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Done
                    </span>
                  ) : (
                    <span className={`text-[11px] font-mono ${theme.muted}`}>
                      {doneSteps}/{r.steps.length}
                    </span>
                  )}
                </div>
                <div className={`text-xs ${theme.muted}`}>
                  {r.duration} · {r.cadence}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SCREEN 2: EISENHOWER MATRIX
// ============================================================================

export function MatrixScreen({
  theme,
  isDark,
  tasks,
  allTasks,
  people,
  filter,
  setFilter,
  maximizedQuadrant,
  setMaximizedQuadrant,
  jiraBaseUrl,
  onToggleFlag,
  onQuickStatusChange,
  onQuickAssigneeChange,
  onQuickCreateTask,
  onReorderTasks,
  onMoveToMatrix,
  onOpenTask,
  onCompleteTask
}: {
  theme: ThemeClasses;
  isDark: boolean;
  tasks: Task[];
  allTasks: Task[];
  people: Person[];
  filter: string;
  setFilter: (f: string) => void;
  maximizedQuadrant: 'Q1' | 'Q2' | 'Q3' | 'Q4' | null;
  setMaximizedQuadrant: (q: 'Q1' | 'Q2' | 'Q3' | 'Q4' | null) => void;
  jiraBaseUrl: string;
  onToggleFlag: (taskId: string, field: 'urgent' | 'important' | 'myDay') => void;
  onQuickStatusChange: (taskId: string, status: TaskStatus) => void;
  onQuickAssigneeChange: (taskId: string, assignee: string) => void;
  onQuickCreateTask: (title: string, urgent: boolean, important: boolean) => void;
  onReorderTasks: (quadrant: 'Q1' | 'Q2' | 'Q3' | 'Q4', taskIds: string[]) => void;
  onMoveToMatrix: (taskId: string) => void;
  onOpenTask: (id: string) => void;
  onCompleteTask: (id: string) => void;
}) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverQuadrant, setDragOverQuadrant] = useState<'Q1' | 'Q2' | 'Q3' | 'Q4' | null>(null);
  const [dragOverRow, setDragOverRow] = useState<{ id: string; position: 'before' | 'after' } | null>(null);
  const [quickAdd, setQuickAdd] = useState<Record<'Q1' | 'Q2' | 'Q3' | 'Q4', string>>({
    Q1: '',
    Q2: '',
    Q3: '',
    Q4: ''
  });
  const scrollRefs = useRef<Record<'Q1' | 'Q2' | 'Q3' | 'Q4', HTMLDivElement | null>>({
    Q1: null,
    Q2: null,
    Q3: null,
    Q4: null
  });

  const backlogTasks = useMemo(() => allTasks.filter((t) => t.status === 'backlog'), [allTasks]);
  const doneTasks = useMemo(() => allTasks.filter((t) => t.status === 'done'), [allTasks]);

  const sortByRank = (list: Task[]) =>
    [...list].sort((a, b) => {
      const ra = a.rank && a.rank > 0 ? a.rank : Number.MAX_SAFE_INTEGER;
      const rb = b.rank && b.rank > 0 ? b.rank : Number.MAX_SAFE_INTEGER;
      if (ra !== rb) return ra - rb;
      return b.id.localeCompare(a.id);
    });

  const filteredTasks = useMemo(() => {
    if (filter === 'all') return tasks;
    if (filter === 'me') return tasks.filter((t) => t.assignee === 'me');
    if (filter === 'email') return tasks.filter((t) => t.type === 'email_reply');
    if (filter === 'on_hold') return tasks.filter((t) => t.status === 'on_hold');
    if (filter === 'waiting_on') return tasks.filter((t) => t.status === 'waiting_on');
    if (filter === 'done') return doneTasks;
    return tasks.filter((t) => t.assignee === filter);
  }, [tasks, doneTasks, filter]);

  const activeFlags = (qId: 'Q1' | 'Q2' | 'Q3' | 'Q4') => {
    if (qId === 'Q1') return (t: Task) => t.urgent && t.important;
    if (qId === 'Q2') return (t: Task) => !t.urgent && t.important;
    if (qId === 'Q3') return (t: Task) => t.urgent && !t.important;
    return (t: Task) => !t.urgent && !t.important;
  };

  const clearDragState = () => {
    setDraggedTaskId(null);
    setDragOverQuadrant(null);
    setDragOverRow(null);
  };

  const commitDrop = (
    targetQuadrant: 'Q1' | 'Q2' | 'Q3' | 'Q4',
    targetTaskId?: string,
    position: 'before' | 'after' = 'after',
    overrideDraggedId?: string
  ) => {
    const movedId = overrideDraggedId || draggedTaskId;
    clearDragState();
    if (!movedId || movedId === targetTaskId) return;

    // Build full ordered ID list for the target quadrant across ALL active tasks (filter-safe)
    const predicate = activeFlags(targetQuadrant);
    const currentOrder = sortByRank(tasks.filter(predicate))
      .map((t) => t.id)
      .filter((id) => id !== movedId);

    if (targetTaskId) {
      const idx = currentOrder.indexOf(targetTaskId);
      if (idx >= 0) {
        currentOrder.splice(position === 'before' ? idx : idx + 1, 0, movedId);
      } else {
        currentOrder.push(movedId);
      }
    } else {
      currentOrder.push(movedId);
    }

    onReorderTasks(targetQuadrant, currentOrder);
  };

  const quadrants: Array<{
    id: 'Q1' | 'Q2' | 'Q3' | 'Q4';
    title: string;
    subtitle: string;
    accent: string;
    items: Task[];
  }> = [
    {
      id: 'Q1',
      title: 'Q1: Do Now',
      subtitle: 'Urgent & Important',
      accent: isDark ? 'text-rose-400' : 'text-rose-600',
      items: sortByRank(filteredTasks.filter((t) => t.urgent && t.important))
    },
    {
      id: 'Q2',
      title: 'Q2: Schedule',
      subtitle: 'Important, Not Urgent',
      accent: isDark ? 'text-blue-400' : 'text-blue-600',
      items: sortByRank(filteredTasks.filter((t) => !t.urgent && t.important))
    },
    {
      id: 'Q3',
      title: 'Q3: Delegate',
      subtitle: 'Urgent, Not Important',
      accent: isDark ? 'text-amber-400' : 'text-amber-600',
      items: sortByRank(filteredTasks.filter((t) => t.urgent && !t.important))
    },
    {
      id: 'Q4',
      title: 'Q4: Backlog',
      subtitle: 'Neither Urgent nor Important',
      accent: theme.muted,
      items: sortByRank(filteredTasks.filter((t) => !t.urgent && !t.important))
    }
  ];

  const filterPills = [
    { id: 'all', label: 'All' },
    { id: 'me', label: 'Me' },
    { id: 'email', label: 'Email Replies' },
    { id: 'on_hold', label: 'On Hold' },
    { id: 'waiting_on', label: 'Waiting On' }
  ];
  const trailingPills = [
    { id: 'backlog', label: `Backlog (${backlogTasks.length})` },
    { id: 'done', label: `Done (${doneTasks.length})` }
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-88px)] gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap shrink-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          {filterPills.map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                onClick={() => setFilter(pill.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                  active ? `${theme.btnPrimary} border-transparent` : theme.btnOutline
                }`}
              >
                {pill.label}
              </button>
            );
          })}
          <PeopleFilterSegment
            people={people}
            tasks={tasks}
            selected={filter}
            onSelect={setFilter}
            isDark={isDark}
            theme={theme}
            rounded="full"
          />
          {trailingPills.map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                onClick={() => setFilter(pill.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                  active ? `${theme.btnPrimary} border-transparent` : theme.btnOutline
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
        <span className={`text-[11px] ${theme.muted}`}>
          {filter === 'done'
            ? `${doneTasks.length} completed`
            : filter === 'backlog'
              ? `${backlogTasks.length} parked off Matrix`
              : `${filteredTasks.length} active · drag rows to move or reorder · ★ My Day`}
        </span>
      </div>

      {filter === 'backlog' ? (
        <div className={`rounded-xl border overflow-y-auto flex-1 ${theme.card}`}>
          {backlogTasks.length === 0 ? (
            <div className={`p-10 text-center text-xs ${theme.muted}`}>
              No tasks in hidden Backlog. Open any task and set status to <strong>Backlog (Hidden)</strong> to park it off the Matrix.
            </div>
          ) : (
            <div className={`divide-y ${isDark ? 'divide-zinc-800/80' : 'divide-zinc-100'}`}>
              {backlogTasks.map((task) => (
                <div
                  key={task.id}
                  className={`px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                    isDark ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onOpenTask(task.id)}
                    className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                  >
                    <span className={`text-[11px] font-mono shrink-0 ${theme.muted}`}>{task.id}</span>
                    <span className="text-xs font-medium truncate">{task.title}</span>
                    <span className={`text-[11px] px-1.5 py-0.5 rounded shrink-0 ${theme.subtleBg} ${theme.muted}`}>
                      @{getAssigneeName(task.assignee, people)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveToMatrix(task.id)}
                    className={`shrink-0 px-2.5 py-1 rounded-md border text-[11px] font-medium ${theme.btnOutline}`}
                  >
                    Move to Matrix
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : filter === 'done' ? (
        <div className={`rounded-xl border overflow-y-auto flex-1 ${theme.card}`}>
          {doneTasks.length === 0 ? (
            <div className={`p-10 text-center text-xs ${theme.muted}`}>No completed tasks yet.</div>
          ) : (
            <div className={`divide-y ${isDark ? 'divide-zinc-800/80' : 'divide-zinc-100'}`}>
              {doneTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => onOpenTask(task.id)}
                  className={`px-4 py-3 cursor-pointer transition-colors space-y-1 ${
                    isDark ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className={`text-[11px] font-mono ${theme.muted}`}>{task.id}</span>
                      <span className="text-xs font-medium truncate">{task.title}</span>
                    </div>
                    <span className={`text-[11px] px-1.5 py-0.5 rounded shrink-0 ${theme.subtleBg} ${theme.muted}`}>
                      @{getAssigneeName(task.assignee, people)}
                    </span>
                  </div>
                  {task.completionFeedback && (
                    <p className={`text-[11px] pl-5 whitespace-pre-wrap ${theme.muted}`}>
                      Feedback: {task.completionFeedback}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
      <div
        className={
          maximizedQuadrant
            ? 'grid grid-cols-1 gap-3 flex-1 min-h-0'
            : 'grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-2 gap-3 flex-1 min-h-0'
        }
      >
        {quadrants
          .filter((q) => !maximizedQuadrant || q.id === maximizedQuadrant)
          .map((q) => {
            const isMax = maximizedQuadrant === q.id;
            const isDropQuadrant = dragOverQuadrant === q.id && draggedTaskId !== null;
            return (
              <div
                key={q.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverQuadrant !== q.id) setDragOverQuadrant(q.id);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setDragOverQuadrant((prev) => (prev === q.id ? null : prev));
                    setDragOverRow(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const movedId = e.dataTransfer.getData('text/plain') || draggedTaskId || undefined;
                  commitDrop(q.id, undefined, 'after', movedId);
                }}
                className={`rounded-xl border flex flex-col min-h-[200px] overflow-hidden transition-shadow ${theme.card} ${
                  isDropQuadrant
                    ? isDark
                      ? 'ring-2 ring-blue-500/60 border-blue-500/60'
                      : 'ring-2 ring-blue-400/70 border-blue-400/70'
                    : ''
                }`}
              >
                <div className={`px-3.5 py-2 border-b flex items-center justify-between shrink-0 ${theme.border}`}>
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className={`text-xs font-semibold ${q.accent}`}>{q.title}</h3>
                    <span className={`text-[11px] truncate ${theme.muted}`}>· {q.subtitle}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${theme.subtleBg} ${theme.muted}`}>
                      {q.items.length}
                    </span>
                    <button
                      onClick={() => setMaximizedQuadrant(isMax ? null : (q.id as 'Q1' | 'Q2' | 'Q3' | 'Q4'))}
                      title={isMax ? 'Restore 2×2 view (Esc)' : `Maximize ${q.id}`}
                      className={`p-1 rounded transition-colors ${theme.btnGhost}`}
                    >
                      {isMax ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

            <div
              ref={(el) => {
                scrollRefs.current[q.id] = el;
              }}
              className={`divide-y overflow-y-auto flex-1 ${isDark ? 'divide-zinc-800/70' : 'divide-zinc-100'}`}
            >
              {q.items.length === 0 ? (
                <div className={`h-full flex items-center justify-center py-6 text-xs ${theme.muted}`}>
                  No tasks in {q.id}
                </div>
              ) : (
                q.items.map((task) => {
                  const isDragging = draggedTaskId === task.id;
                  const dropPos = dragOverRow?.id === task.id ? dragOverRow.position : null;
                  return (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => {
                      setDraggedTaskId(task.id);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', task.id);
                    }}
                    onDragEnd={clearDragState}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      e.dataTransfer.dropEffect = 'move';
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pos: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                      if (dragOverQuadrant !== q.id) setDragOverQuadrant(q.id);
                      if (dragOverRow?.id !== task.id || dragOverRow.position !== pos) {
                        setDragOverRow({ id: task.id, position: pos });
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const movedId = e.dataTransfer.getData('text/plain') || draggedTaskId || undefined;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pos: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                      commitDrop(q.id, task.id, pos, movedId);
                    }}
                    className={`px-3 py-1.5 flex items-center justify-between gap-2 transition-colors cursor-grab active:cursor-grabbing ${
                      isDragging ? 'opacity-40' : ''
                    } ${
                      dropPos === 'before' ? 'border-t-2 border-t-blue-500' : ''
                    } ${
                      dropPos === 'after' ? 'border-b-2 border-b-blue-500' : ''
                    } ${
                      isDark ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
                    }`}
                  >
                    <div
                      onClick={() => onOpenTask(task.id)}
                      className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
                    >
                      <span className={`text-[10px] font-mono shrink-0 w-10 ${theme.muted}`}>{task.id}</span>
                      <span className="text-xs font-medium truncate">{task.title}</span>
                      {task.type === 'email_reply' && (
                        <Mail
                          className={`w-3 h-3 shrink-0 ${isDark ? 'text-sky-400' : 'text-sky-600'}`}
                          aria-label="Email Reply"
                        />
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {task.jiraId && (() => {
                        const url = buildJiraUrl(jiraBaseUrl, task.jiraId);
                        return url ? (
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title={`Open ${task.jiraId} in Jira`}
                            className={`hidden md:inline-flex items-center gap-0.5 text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                              isDark
                                ? 'bg-indigo-950/50 border-indigo-900 text-indigo-300 hover:bg-indigo-950'
                                : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                            }`}
                          >
                            {task.jiraId}
                          </a>
                        ) : (
                          <span className={`hidden md:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded ${theme.subtleBg} ${theme.muted}`}>
                            {task.jiraId}
                          </span>
                        );
                      })()}
                      <InlineStatusSelect
                        task={task}
                        isDark={isDark}
                        onStatusChange={onQuickStatusChange}
                        onComplete={onCompleteTask}
                      />
                      <div className="hidden sm:inline-flex relative items-center shrink-0">
                        <select
                          aria-label={`Change assignee for ${task.id}`}
                          value={task.assignee}
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            e.stopPropagation();
                            if (e.target.value !== task.assignee) {
                              onQuickAssigneeChange(task.id, e.target.value);
                            }
                          }}
                          title="Reassign task"
                          className={`appearance-none h-[22px] pl-1.5 pr-4 text-[10px] rounded border border-transparent outline-none cursor-pointer whitespace-nowrap leading-none ${theme.subtleBg} ${theme.muted}`}
                        >
                          <option value="me">@Me</option>
                          {people.map((p) => (
                            <option key={p.slug} value={p.slug}>
                              @{p.name.split(' ')[0]}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className={`w-2.5 h-2.5 pointer-events-none absolute right-1 ${theme.muted}`} />
                      </div>
                      {task.dueDate && (
                        <span
                          title={`Due ${task.dueDate}`}
                          className={`hidden xl:inline-block text-[10px] font-mono px-1 whitespace-nowrap ${
                            task.dueDate < TODAY ? 'text-rose-500 font-semibold' : theme.muted
                          }`}
                        >
                          {formatShortDueDate(task.dueDate)}
                        </span>
                      )}
                      <button
                        onClick={() => onToggleFlag(task.id, 'myDay')}
                        title="Toggle My Day"
                        className={`w-5 h-5 rounded text-[10px] border flex items-center justify-center transition-colors ${
                          task.myDay
                            ? isDark
                              ? 'bg-amber-950/70 border-amber-800 text-amber-300'
                              : 'bg-amber-50 border-amber-200 text-amber-700'
                            : theme.btnOutline + ' opacity-50 hover:opacity-100'
                        }`}
                      >
                        ★
                      </button>
                    </div>
                  </div>
                  );
                })
              )}
            </div>
            {filter !== 'done' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const title = quickAdd[q.id].trim();
                  if (!title) return;
                  const urgent = q.id === 'Q1' || q.id === 'Q3';
                  const important = q.id === 'Q1' || q.id === 'Q2';
                  onQuickCreateTask(title, urgent, important);
                  setQuickAdd((prev) => ({ ...prev, [q.id]: '' }));
                  window.setTimeout(() => {
                    const el = scrollRefs.current[q.id];
                    if (el) el.scrollTop = el.scrollHeight;
                  }, 150);
                }}
                className={`px-3 py-1.5 border-t shrink-0 ${theme.border} ${theme.subtleBg}`}
              >
                <input
                  type="text"
                  value={quickAdd[q.id]}
                  onChange={(e) => setQuickAdd((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder={`+ Add to ${q.id} (Enter)...`}
                  className={`w-full px-2 py-1 rounded text-[11px] border outline-none ${theme.input}`}
                />
              </form>
            )}
          </div>
          );
        })}
      </div>
      )}
    </div>
  );
}

// ============================================================================

export function QuadrantBadge({ q, isDark }: { q: 'Q1' | 'Q2' | 'Q3' | 'Q4'; isDark: boolean }) {
  const styles = {
    Q1: isDark ? 'bg-rose-950/60 text-rose-300 border-rose-900' : 'bg-rose-50 text-rose-700 border-rose-200',
    Q2: isDark ? 'bg-blue-950/60 text-blue-300 border-blue-900' : 'bg-blue-50 text-blue-700 border-blue-200',
    Q3: isDark ? 'bg-amber-950/60 text-amber-300 border-amber-900' : 'bg-amber-50 text-amber-700 border-amber-200',
    Q4: isDark ? 'bg-zinc-800 text-zinc-300 border-zinc-700' : 'bg-zinc-100 text-zinc-600 border-zinc-200'
  };
  return <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border ${styles[q]}`}>{q}</span>;
}

