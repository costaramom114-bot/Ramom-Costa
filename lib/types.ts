export interface User {
  id: string;
  name: string;
  email: string;
  school: string;
}

export interface Grade {
  id: string;
  subject: string;
  n1: number | null;
  n2: number | null;
  n3: number | null;
  n4: number | null;
  recovery: number | null;
}

export interface Deadline {
  id: string;
  title: string;
  date: string;
  completed: boolean;
}

export interface AppData {
  grades: Grade[];
  deadlines: Deadline[];
}
