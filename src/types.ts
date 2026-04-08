export type ProjectStatus = 'Planning' | 'In Progress' | 'On Hold' | 'Completed';

export interface Project {
  id: string;
  name: string;
  location: string;
  status: ProjectStatus;
  progress: number;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
}

export interface SiteLog {
  id: string;
  projectId: string;
  date: string;
  author: string;
  content: string;
  weather: string;
  photos: string[];
}

export interface MaterialEstimate {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
}
