export interface ITask {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'doing' | 'done';
  priority: 'Cao' | 'Trung bình' | 'Thấp';
  deadline: string;
  tags: string[];
}