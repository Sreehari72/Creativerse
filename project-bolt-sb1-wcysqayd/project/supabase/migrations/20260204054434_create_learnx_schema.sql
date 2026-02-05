/*
  # LearnX Platform Database Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, references auth.users)
      - `role` (text: 'student' or 'mentor')
      - `full_name` (text)
      - `avatar_url` (text, optional)
      - `created_at` (timestamptz)
    
    - `fields`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `description` (text)
      - `icon` (text)
      - `color` (text)
      - `created_at` (timestamptz)
    
    - `courses`
      - `id` (uuid, primary key)
      - `field_id` (uuid, references fields)
      - `instructor_id` (uuid, references profiles)
      - `title` (text)
      - `description` (text)
      - `short_description` (text)
      - `difficulty` (text: 'beginner', 'intermediate', 'advanced')
      - `duration_weeks` (integer, default 16)
      - `image_url` (text)
      - `created_at` (timestamptz)
    
    - `weeks`
      - `id` (uuid, primary key)
      - `course_id` (uuid, references courses)
      - `week_number` (integer)
      - `title` (text)
      - `description` (text)
      - `created_at` (timestamptz)
    
    - `modules`
      - `id` (uuid, primary key)
      - `week_id` (uuid, references weeks)
      - `module_number` (integer)
      - `title` (text)
      - `description` (text)
      - `video_url` (text, optional)
      - `transcript` (text, optional)
      - `duration_minutes` (integer)
      - `created_at` (timestamptz)
    
    - `assignments`
      - `id` (uuid, primary key)
      - `week_id` (uuid, references weeks, optional)
      - `course_id` (uuid, references courses)
      - `type` (text: 'weekly' or 'final')
      - `title` (text)
      - `instructions` (text)
      - `rubric` (text)
      - `max_attempts` (integer, default -1 for unlimited, 3 for final)
      - `created_at` (timestamptz)
    
    - `enrollments`
      - `id` (uuid, primary key)
      - `student_id` (uuid, references profiles)
      - `course_id` (uuid, references courses)
      - `enrolled_at` (timestamptz)
      - `completed` (boolean, default false)
    
    - `submissions`
      - `id` (uuid, primary key)
      - `assignment_id` (uuid, references assignments)
      - `student_id` (uuid, references profiles)
      - `attempt_number` (integer)
      - `content` (text)
      - `status` (text: 'pending', 'passed', 'failed')
      - `feedback` (text, optional)
      - `submitted_at` (timestamptz)
    
    - `progress`
      - `id` (uuid, primary key)
      - `student_id` (uuid, references profiles)
      - `module_id` (uuid, references modules)
      - `completed` (boolean, default false)
      - `completed_at` (timestamptz, optional)
    
    - `certificates`
      - `id` (uuid, primary key)
      - `student_id` (uuid, references profiles)
      - `course_id` (uuid, references courses)
      - `issued_at` (timestamptz)
      - `certificate_url` (text, optional)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Students can read their own data and all public course content
    - Mentors can manage their own courses
    - Public can browse courses and fields
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('student', 'mentor')),
  full_name text NOT NULL,
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create fields table
CREATE TABLE IF NOT EXISTS fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text NOT NULL,
  icon text NOT NULL,
  color text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE fields ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view fields"
  ON fields FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Mentors can manage fields"
  ON fields FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'mentor'
    )
  );

-- Create courses table
CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  field_id uuid REFERENCES fields ON DELETE CASCADE,
  instructor_id uuid REFERENCES profiles ON DELETE SET NULL,
  title text NOT NULL,
  description text NOT NULL,
  short_description text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  duration_weeks integer DEFAULT 16,
  image_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view courses"
  ON courses FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Mentors can create courses"
  ON courses FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'mentor'
    )
  );

CREATE POLICY "Mentors can update own courses"
  ON courses FOR UPDATE
  TO authenticated
  USING (instructor_id = auth.uid())
  WITH CHECK (instructor_id = auth.uid());

CREATE POLICY "Mentors can delete own courses"
  ON courses FOR DELETE
  TO authenticated
  USING (instructor_id = auth.uid());

-- Create weeks table
CREATE TABLE IF NOT EXISTS weeks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses ON DELETE CASCADE,
  week_number integer NOT NULL,
  title text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(course_id, week_number)
);

ALTER TABLE weeks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view weeks"
  ON weeks FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Course instructors can manage weeks"
  ON weeks FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = weeks.course_id
      AND courses.instructor_id = auth.uid()
    )
  );

-- Create modules table
CREATE TABLE IF NOT EXISTS modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_id uuid REFERENCES weeks ON DELETE CASCADE,
  module_number integer NOT NULL,
  title text NOT NULL,
  description text,
  video_url text,
  transcript text,
  duration_minutes integer DEFAULT 30,
  created_at timestamptz DEFAULT now(),
  UNIQUE(week_id, module_number)
);

ALTER TABLE modules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view modules"
  ON modules FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Course instructors can manage modules"
  ON modules FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      JOIN weeks ON weeks.course_id = courses.id
      WHERE weeks.id = modules.week_id
      AND courses.instructor_id = auth.uid()
    )
  );

-- Create assignments table
CREATE TABLE IF NOT EXISTS assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_id uuid REFERENCES weeks ON DELETE CASCADE,
  course_id uuid REFERENCES courses ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('weekly', 'final')),
  title text NOT NULL,
  instructions text NOT NULL,
  rubric text,
  max_attempts integer DEFAULT -1,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view assignments"
  ON assignments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Course instructors can manage assignments"
  ON assignments FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = assignments.course_id
      AND courses.instructor_id = auth.uid()
    )
  );

-- Create enrollments table
CREATE TABLE IF NOT EXISTS enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES profiles ON DELETE CASCADE,
  course_id uuid REFERENCES courses ON DELETE CASCADE,
  enrolled_at timestamptz DEFAULT now(),
  completed boolean DEFAULT false,
  UNIQUE(student_id, course_id)
);

ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own enrollments"
  ON enrollments FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Students can create own enrollments"
  ON enrollments FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

CREATE POLICY "Students can update own enrollments"
  ON enrollments FOR UPDATE
  TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Instructors can view course enrollments"
  ON enrollments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = enrollments.course_id
      AND courses.instructor_id = auth.uid()
    )
  );

-- Create submissions table
CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid REFERENCES assignments ON DELETE CASCADE,
  student_id uuid REFERENCES profiles ON DELETE CASCADE,
  attempt_number integer NOT NULL,
  content text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'passed', 'failed')),
  feedback text,
  submitted_at timestamptz DEFAULT now()
);

ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own submissions"
  ON submissions FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Students can create own submissions"
  ON submissions FOR INSERT
  TO authenticated
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Instructors can view course submissions"
  ON submissions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM assignments
      JOIN courses ON courses.id = assignments.course_id
      WHERE assignments.id = submissions.assignment_id
      AND courses.instructor_id = auth.uid()
    )
  );

CREATE POLICY "Instructors can update course submissions"
  ON submissions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM assignments
      JOIN courses ON courses.id = assignments.course_id
      WHERE assignments.id = submissions.assignment_id
      AND courses.instructor_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM assignments
      JOIN courses ON courses.id = assignments.course_id
      WHERE assignments.id = submissions.assignment_id
      AND courses.instructor_id = auth.uid()
    )
  );

-- Create progress table
CREATE TABLE IF NOT EXISTS progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES profiles ON DELETE CASCADE,
  module_id uuid REFERENCES modules ON DELETE CASCADE,
  completed boolean DEFAULT false,
  completed_at timestamptz,
  UNIQUE(student_id, module_id)
);

ALTER TABLE progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own progress"
  ON progress FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Students can manage own progress"
  ON progress FOR ALL
  TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Instructors can view course progress"
  ON progress FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM modules
      JOIN weeks ON weeks.id = modules.week_id
      JOIN courses ON courses.id = weeks.course_id
      WHERE modules.id = progress.module_id
      AND courses.instructor_id = auth.uid()
    )
  );

-- Create certificates table
CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES profiles ON DELETE CASCADE,
  course_id uuid REFERENCES courses ON DELETE CASCADE,
  issued_at timestamptz DEFAULT now(),
  certificate_url text,
  UNIQUE(student_id, course_id)
);

ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own certificates"
  ON certificates FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Instructors can manage course certificates"
  ON certificates FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = certificates.course_id
      AND courses.instructor_id = auth.uid()
    )
  );