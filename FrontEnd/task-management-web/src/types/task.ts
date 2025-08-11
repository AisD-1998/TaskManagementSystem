export type Status = 'ToDo' | 'InProgress' | 'Completed';
export type Priority = 'Low' | 'Medium' | 'High';

export type Task = {
  id: string;
  title: string;
  description: string;
  dueDate: string; // ISO
  completedDate?: string; // ISO - only when status is Completed
  priority: Priority;
  status: Status;
  assignedToUserId?: string;
  projectId: string;
  order?: number;
  assignedToName?: string;
  projectName?: string;
};
