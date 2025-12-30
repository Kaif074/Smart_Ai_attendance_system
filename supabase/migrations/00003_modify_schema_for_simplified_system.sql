-- Drop face_embeddings table (no longer needed)
DROP TABLE IF EXISTS public.face_embeddings CASCADE;

-- Add student_id field to students table
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS student_id TEXT UNIQUE NOT NULL DEFAULT '';

-- Update students table to make student_id required
ALTER TABLE public.students ALTER COLUMN student_id DROP DEFAULT;

-- Create index on student_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_students_student_id ON public.students(student_id);

-- Create fixed admin account
-- First, insert into auth.users (this will be the admin user)
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change
)
SELECT
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@miaoda.com',
  crypt('admin@123', gen_salt('bf')),
  NOW(),
  '{"username": "admin"}'::jsonb,
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
WHERE NOT EXISTS (
  SELECT 1 FROM auth.users WHERE email = 'admin@miaoda.com'
)
RETURNING id;

-- Insert admin profile
INSERT INTO public.profiles (id, email, username, role)
SELECT 
  id,
  'admin@miaoda.com',
  'admin',
  'admin'::public.user_role
FROM auth.users
WHERE email = 'admin@miaoda.com'
ON CONFLICT (id) DO NOTHING;

-- Update trigger to not auto-assign admin role (since we have fixed admin)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- All new users are students by default
  INSERT INTO public.profiles (id, email, username, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', SPLIT_PART(NEW.email, '@', 1)),
    'student'::public.user_role
  );
  RETURN NEW;
END;
$$;

-- Add comment to students table
COMMENT ON COLUMN public.students.student_id IS 'Unique student identifier for attendance marking';