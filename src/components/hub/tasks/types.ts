export interface TaskData {
  id: string;
  title: string;
  status: string;
  category: string;
  origin: string;
  projectName: string;
  priority: string;
  dueDate: string;
}

export const STATUS_CYCLE: string[] = ['todo', 'in-progress', 'done'];

export const STATUS_DOT: Record<string, string> = {
  'todo': 'bg-zinc-300',
  'in-progress': 'bg-blue-500',
  'done': 'bg-emerald-500',
};
