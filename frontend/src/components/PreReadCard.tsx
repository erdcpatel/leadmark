import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Clock,
  Lightbulb,
  ListChecks,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { TODAY, daysBetween } from '../lib/helpers';
import type { Idea, Lead, Person, Task, ThemeClasses } from '../types';

function extractTagLines(text: string, tag: string): string[] {
  if (!text.trim()) return [];
  const token = `[${tag.toUpperCase()}]`;
  return text
    .split('\n')
    .map((l) => l.trim().replace(/^[-*]\s+/, '').trim())
    .filter((l) => l.toUpperCase().includes(token));
}

function statusRank(task: Task, today: string): number {
  if (task.dueDate && task.dueDate < today) return 0;
  if (task.status === 'on_hold') return 1;
  if (task.status === 'waiting_on') return 2;
  if (task.status === 'in_progress') return 3;
  return 4;
}

export function PreReadCard({
  theme,
  isDark,
  kind,
  person,
  lead,
  tasks,
  ideas,
  today = TODAY,
  onOpenTask,
  onOpenIdeas,
  onStartPreppedNote
}: {
  theme: ThemeClasses;
  isDark: boolean;
  kind: 'person' | 'lead';
  person?: Person;
  lead?: Lead;
  tasks: Task[];
  ideas?: Idea[];
  today?: string;
  onOpenTask: (taskId: string) => void;
  onOpenIdeas?: () => void;
  onStartPreppedNote: (parkingItems: string[]) => void;
}) {
  const [open, setOpen] = useState(true);

  const entitySlug = kind === 'person' ? person?.slug || '' : lead?.slug || '';
  const lastMet = kind === 'person' ? person?.lastMet || today : lead?.lastMet || today;
  const parkingLot = kind === 'person' ? person?.parkingLot || [] : lead?.parkingLot || [];
  const daysSinceMet = daysBetween(lastMet, today);

  const relevantTasks = useMemo(() => {
    const sourceRef = kind === 'person' ? `people/${entitySlug}.md` : `leads/${entitySlug}.md`;
    return tasks
      .filter((t) => t.status !== 'done' && t.status !== 'backlog')
      .filter((t) =>
        kind === 'person'
          ? t.assignee === entitySlug || t.source === sourceRef
          : t.source === sourceRef
      )
      .sort((a, b) => statusRank(a, today) - statusRank(b, today));
  }, [tasks, kind, entitySlug, today]);

  const uncreditedIdeas = useMemo(() => {
    if (kind !== 'person' || !ideas) return [];
    return ideas.filter(
      (i) => i.proposedBy === entitySlug && !i.credited && i.status !== 'archived' && i.status !== 'parked'
    );
  }, [ideas, kind, entitySlug]);

  const lastLog = kind === 'person' ? person?.logs[0] : lead?.logs[0];
  const lastConcerns = useMemo(() => {
    if (kind === 'person' && person?.logs[0]) {
      return extractTagLines(person.logs[0].concerns, 'CONCERN');
    }
    return [];
  }, [kind, person]);
  const lastDecisions = useMemo(() => {
    if (kind === 'lead' && lead?.logs[0]) {
      return extractTagLines(lead.logs[0].decisions, 'DECISION');
    }
    return [];
  }, [kind, lead]);

  const openExpectations = useMemo(() => {
    if (kind !== 'lead' || !lead) return [];
    return lead.expectations.filter((e) => e.status === 'todo');
  }, [kind, lead]);

  const attentionTasks = relevantTasks.filter(
    (t) => (t.dueDate && t.dueDate < today) || t.status === 'on_hold' || t.status === 'waiting_on'
  );
  const lastActions = lastLog?.actionItems || [];

  const totalSignals =
    relevantTasks.length +
    lastActions.length +
    lastConcerns.length +
    lastDecisions.length +
    openExpectations.length +
    parkingLot.length +
    uncreditedIdeas.length;

  if (totalSignals === 0 && daysSinceMet <= 14) {
    return null;
  }

  return (
    <div
      className={`rounded-xl border overflow-hidden ${
        isDark
          ? 'bg-amber-950/15 border-amber-900/50'
          : 'bg-amber-50/50 border-amber-200/80'
      }`}
    >
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 text-left min-w-0"
        >
          {open ? (
            <ChevronDown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          )}
          <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            2-Minute Pre-Read
          </span>
          {daysSinceMet > 14 && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-rose-500/15 text-rose-600 dark:text-rose-400">
              {daysSinceMet}d since last sync
            </span>
          )}
          <span className={`text-[11px] truncate ${theme.muted}`}>
            {attentionTasks.length > 0 && `${attentionTasks.length} flagged · `}
            {relevantTasks.length} open task{relevantTasks.length === 1 ? '' : 's'} ·{' '}
            {parkingLot.length} parking lot
            {uncreditedIdeas.length > 0 && ` · ${uncreditedIdeas.length} idea${uncreditedIdeas.length === 1 ? '' : 's'}`}
            {openExpectations.length > 0 && ` · ${openExpectations.length} commitment${openExpectations.length === 1 ? '' : 's'}`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onStartPreppedNote(parkingLot)}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors shrink-0 ${
            isDark
              ? 'border-amber-800 bg-amber-950/50 text-amber-200 hover:bg-amber-900/50'
              : 'border-amber-300 bg-white text-amber-900 hover:bg-amber-100/70'
          }`}
          title="Start a new meeting note pre-filled with Parking Lot items"
        >
          <Sparkles className="w-3 h-3" />
          <span>Prep Note</span>
        </button>
      </div>

      {open && (
        <div
          className={`px-4 py-3 border-t grid grid-cols-1 md:grid-cols-2 gap-4 text-xs ${
            isDark ? 'border-amber-900/40' : 'border-amber-200/70'
          }`}
        >
          {/* Left column: Active / Flagged Tasks & Commitments */}
          <div className="space-y-2.5">
            {relevantTasks.length > 0 && (
              <div>
                <div className={`text-[11px] font-semibold mb-1.5 flex items-center gap-1.5 ${theme.muted}`}>
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>Open Tasks to Review ({relevantTasks.length})</span>
                </div>
                <ul className="space-y-1">
                  {relevantTasks.slice(0, 5).map((t) => {
                    const isOverdue = Boolean(t.dueDate && t.dueDate < today);
                    return (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => onOpenTask(t.id)}
                          className={`w-full text-left flex items-center justify-between gap-2 px-2 py-1 rounded-md transition-colors ${
                            isDark ? 'hover:bg-zinc-900/70' : 'hover:bg-white/90'
                          }`}
                        >
                          <span className="truncate">
                            <span className="font-mono text-[10px] opacity-70 mr-1.5">{t.id}</span>
                            <span>{t.title}</span>
                          </span>
                          <span
                            className={`text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0 ${
                              isOverdue
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                : t.status === 'on_hold'
                                  ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                                  : t.status === 'waiting_on'
                                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                    : isDark
                                      ? 'bg-zinc-800 text-zinc-300'
                                      : 'bg-zinc-200/70 text-zinc-700'
                            }`}
                          >
                            {isOverdue ? 'overdue' : t.status.replace('_', ' ')}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                  {relevantTasks.length > 5 && (
                    <li className={`text-[11px] pl-2 ${theme.muted}`}>
                      +{relevantTasks.length - 5} more open tasks below
                    </li>
                  )}
                </ul>
              </div>
            )}

            {openExpectations.length > 0 && (
              <div>
                <div className={`text-[11px] font-semibold mb-1.5 ${theme.muted}`}>
                  Open Commitments ({openExpectations.length})
                </div>
                <ul className="space-y-1">
                  {openExpectations.slice(0, 4).map((e) => (
                    <li key={e.id} className="flex items-start justify-between gap-2 pl-1">
                      <span className="leading-snug">• {e.text}</span>
                      {e.target && (
                        <span className={`font-mono text-[10px] shrink-0 ${theme.muted}`}>
                          {e.target}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {uncreditedIdeas.length > 0 && (
              <div>
                <div className={`text-[11px] font-semibold mb-1 flex items-center gap-1.5 ${theme.muted}`}>
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  <span>Uncredited Ideas Proposed ({uncreditedIdeas.length})</span>
                </div>
                <ul className="space-y-1">
                  {uncreditedIdeas.map((idea) => (
                    <li key={idea.id} className="flex items-center justify-between gap-2 pl-1">
                      <span className="truncate">
                        <span className="font-mono text-[10px] opacity-70 mr-1.5">{idea.id}</span>
                        {idea.title}
                      </span>
                      {onOpenIdeas && (
                        <button
                          type="button"
                          onClick={onOpenIdeas}
                          className="text-[10px] font-medium text-amber-600 dark:text-amber-400 hover:underline shrink-0"
                        >
                          Open Ideas
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right column: Parking Lot & Last Log Carryover */}
          <div className="space-y-2.5">
            {parkingLot.length > 0 && (
              <div>
                <div className={`text-[11px] font-semibold mb-1 flex items-center gap-1.5 ${theme.muted}`}>
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Parking Lot Topics ({parkingLot.length})</span>
                </div>
                <ul className="space-y-1">
                  {parkingLot.map((item, idx) => (
                    <li key={idx} className="leading-snug pl-1">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(lastConcerns.length > 0 || lastDecisions.length > 0 || lastActions.length > 0) && lastLog && (
              <div>
                <div className={`text-[11px] font-semibold mb-1 flex items-center gap-1.5 ${theme.muted}`}>
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  <span>Carryover from {lastLog.date}</span>
                </div>
                <ul className="space-y-1">
                  {lastConcerns.map((c, idx) => (
                    <li key={`c-${idx}`} className="leading-snug pl-1 text-amber-700 dark:text-amber-300">
                      • {c}
                    </li>
                  ))}
                  {lastDecisions.map((d, idx) => (
                    <li key={`d-${idx}`} className="leading-snug pl-1 text-blue-700 dark:text-blue-300">
                      • {d}
                    </li>
                  ))}
                  {lastActions.slice(0, 3).map((a, idx) => (
                    <li key={`a-${idx}`} className={`leading-snug pl-1 ${theme.muted}`}>
                      • Action: {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
