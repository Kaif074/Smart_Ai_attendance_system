export interface Option {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
  withCount?: boolean;
}

export type UserRole = 'student' | 'admin';

export interface Profile {
  id: string;
  email: string | null;
  username: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Student {
  id: string;
  user_id: string | null;
  student_id: string;
  full_name: string;
  age: number;
  branch: string;
  section: string;
  year: number;
  created_at: string;
  updated_at: string;
}

export interface FaceEmbedding {
  id: string;
  student_id: string;
  embedding: number[];
  image_url: string | null;
  created_at: string;
}

export interface Attendance {
  id: string;
  student_id: string;
  date: string;
  time: string;
  created_at: string;
}

export interface AttendanceWithStudent extends Attendance {
  student: Student;
}
