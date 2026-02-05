export type UserRole = 'student' | 'mentor';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  avatar_url?: string;
  created_at: string;
}

export interface Field {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  created_at: string;
}

export interface Course {
  id: string;
  field_id: string;
  instructor_id: string;
  title: string;
  description: string;
  short_description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration_weeks: number;
  image_url?: string;
  created_at: string;
  field?: Field;
  instructor?: Profile;
}

export interface Week {
  id: string;
  course_id: string;
  week_number: number;
  title: string;
  description?: string;
  created_at: string;
}

export interface Module {
  id: string;
  week_id: string;
  module_number: number;
  title: string;
  description?: string;
  video_url?: string;
  transcript?: string;
  duration_minutes: number;
  created_at: string;
}

export interface Assignment {
  id: string;
  week_id?: string;
  course_id: string;
  type: 'weekly' | 'final';
  title: string;
  instructions: string;
  rubric?: string;
  max_attempts: number;
  created_at: string;
}

export interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  enrolled_at: string;
  completed: boolean;
}

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  attempt_number: number;
  content: string;
  status: 'pending' | 'passed' | 'failed';
  feedback?: string;
  submitted_at: string;
}

export interface Progress {
  id: string;
  student_id: string;
  module_id: string;
  completed: boolean;
  completed_at?: string;
}

export interface Certificate {
  id: string;
  student_id: string;
  course_id: string;
  issued_at: string;
  certificate_url?: string;
}
