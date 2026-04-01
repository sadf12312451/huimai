import type { CareTask } from '@/types';

interface TaskCardProps {
  task: CareTask;
  onStart: (id: string) => void;
  onComplete: (id: string) => void;
}

const typeIconMap: Record<CareTask['type'], string> = {
  routine: '📋',
  alert: '⚠️',
  medication: '💊',
  check: '🔍',
};

const priorityConfig: Record<CareTask['priority'], { label: string; className: string }> = {
  urgent: { label: '紧急', className: 'bg-red-500/20 text-red-400' },
  high: { label: '高', className: 'bg-orange-500/20 text-orange-400' },
  medium: { label: '中', className: 'bg-yellow-500/20 text-yellow-400' },
  low: { label: '低', className: 'bg-green-500/20 text-green-400' },
};

function getDeadlineStatus(deadline?: string): { text: string; className: string } | null {
  if (!deadline) return null;
  const now = Date.now();
  const deadlineTime = new Date(deadline).getTime();
  const diff = deadlineTime - now;
  if (diff < 0) {
    return { text: '已逾期', className: 'text-red-400' };
  }
  if (diff < 30 * 60 * 1000) {
    return { text: '即将到期', className: 'text-red-400' };
  }
  return null;
}

function isOverdue(task: CareTask): boolean {
  if (task.status === 'completed' || !task.deadline) return false;
  return new Date(task.deadline).getTime() < Date.now();
}

export function TaskCard({ task, onStart, onComplete }: TaskCardProps) {
  const overdue = isOverdue(task);
  const deadlineStatus = getDeadlineStatus(task.deadline);
  const priority = priorityConfig[task.priority];
  const isCompleted = task.status === 'completed';
  const isInProgress = task.status === 'in_progress';

  return (
    <div
      className={[
        'bg-slate-900 rounded-xl relative overflow-hidden',
        isCompleted && 'opacity-60',
        overdue && 'border-2 border-red-500/50',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ padding: 'var(--m-card-padding)' }}
    >
      {isInProgress && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg flex-shrink-0">{typeIconMap[task.type]}</span>
            <span className="font-bold text-white truncate">{task.title}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
            {task.elderlyName && <span>{task.elderlyName}</span>}
            {task.roomNumber && <span>· {task.roomNumber}房</span>}
          </div>

          <div className="flex items-center gap-2 text-sm">
            {task.deadline && (
              <span className={deadlineStatus ? deadlineStatus.className : 'text-slate-400'}>
                {deadlineStatus ? deadlineStatus.text : `截止 ${new Date(task.deadline).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`}
              </span>
            )}
            <span className={`text-xs px-1.5 py-0.5 rounded ${priority.className}`}>
              {priority.label}
            </span>
          </div>

          {isCompleted && (
            <div className="text-sm text-slate-400 mt-1">✓ 已完成</div>
          )}
        </div>

        {!isCompleted && (
          <button
            onClick={() => (isInProgress ? onComplete(task.id) : onStart(task.id))}
            className={[
              'flex-shrink-0 rounded-lg text-white font-medium px-4',
              isInProgress ? 'bg-green-500' : 'bg-cyan-500',
            ].join(' ')}
            style={{
              height: 'var(--m-button-height)',
              fontSize: 'var(--m-button-font)',
            }}
          >
            {isInProgress ? '完成' : '开始'}
          </button>
        )}
      </div>
    </div>
  );
}
