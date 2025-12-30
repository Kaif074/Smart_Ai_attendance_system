-- Drop existing foreign key constraints and recreate with CASCADE
ALTER TABLE public.students DROP CONSTRAINT IF EXISTS students_user_id_fkey;
ALTER TABLE public.students 
  ADD CONSTRAINT students_user_id_fkey 
  FOREIGN KEY (user_id) 
  REFERENCES auth.users(id) 
  ON DELETE CASCADE;

-- Face embeddings should cascade delete when student is deleted
ALTER TABLE public.face_embeddings DROP CONSTRAINT IF EXISTS face_embeddings_student_id_fkey;
ALTER TABLE public.face_embeddings 
  ADD CONSTRAINT face_embeddings_student_id_fkey 
  FOREIGN KEY (student_id) 
  REFERENCES public.students(id) 
  ON DELETE CASCADE;

-- Attendance should cascade delete when student is deleted
ALTER TABLE public.attendance DROP CONSTRAINT IF EXISTS attendance_student_id_fkey;
ALTER TABLE public.attendance 
  ADD CONSTRAINT attendance_student_id_fkey 
  FOREIGN KEY (student_id) 
  REFERENCES public.students(id) 
  ON DELETE CASCADE;

-- Create a function to delete user account when student is deleted
CREATE OR REPLACE FUNCTION delete_user_on_student_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Delete the auth user if it exists
  IF OLD.user_id IS NOT NULL THEN
    DELETE FROM auth.users WHERE id = OLD.user_id;
  END IF;
  RETURN OLD;
END;
$$;

-- Create trigger to delete user account when student is deleted
DROP TRIGGER IF EXISTS trigger_delete_user_on_student_delete ON public.students;
CREATE TRIGGER trigger_delete_user_on_student_delete
  BEFORE DELETE ON public.students
  FOR EACH ROW
  EXECUTE FUNCTION delete_user_on_student_delete();