import { useState } from 'react';
import { mockCareTasks } from '@/data/mock';
import type { CareTask } from '@/types';
import { TaskCard } from '@/mobile/components/TaskCard';

const priorityOrder: Record<CareTask['priority'], number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

function isOverdue(task: CareTask): boolean {
  if (task.status === 'completed' || !task.deadline) return false;
  return new Date(task.deadline).getTime() < Date.now();
}

function getSortKey(task: CareTask): [number, number] {
  let statusOrder: number;
  if (isOverdue(task)) {
    statusOrder = 0;
  } else if (task.status === 'pending') {
    statusOrder = 1;
  } else if (task.status === 'in_progress') {
    statusOrder = 2;
  } else {
    statusOrder = 3;
  }
  return [statusOrder, priorityOrder[task.priority]];
}

function sortTasks(tasks: CareTask[]): CareTask[] {
  return [...tasks].sort((a, b) => {
    const [aStatus, aPriority] = getSortKey(a);
    const [bStatus, bPriority] = getSortKey(b);
    return aStatus - bStatus || aPriority - bPriority;
  });
}

export function MobileTasks() {
  const [tasks, setTasks] = useState<CareTask[]>(() => sortTasks(mockCareTasks));

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const today = new Date();
  const dateStr = today.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  const handleStart = (id: string) => {
    setTasks((prev) =>
      sortTasks(
        prev.map((t) => (t.id === id ? { ...t, status: 'in_progress' as const } : t))
      )
    );
  };

  const handleComplete = (id: string) => {
    setTasks((prev) =>
      sortTasks(
        prev.map((t) =>
          t.id === id ? { ...t, status: 'completed' as const, completedAt: new Date().toISOString() } : t
        )
      )
    );
  };

  return (
    <div className="px-4 py-3">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-white mb-1">{dateStr}</h2>
        <p className="text-sm text-slate-400">
          今日 {totalCount} 项任务，已完成 {completedCount} 项
        </p>
        <div className="mt-2 h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-cyan-500 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--m-card-gap)' }}>
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onStart={handleStart}
            onComplete={handleComplete}
          />
        ))}
      </div>
    </div>
  );
}
