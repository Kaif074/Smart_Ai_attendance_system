-- Remove the trigger since we're handling user deletion through edge function
DROP TRIGGER IF EXISTS trigger_delete_user_on_student_delete ON public.students;
DROP FUNCTION IF EXISTS delete_user_on_student_delete();

-- Ensure CASCADE deletes are in place for related data
ALTER TABLE public.face_embeddings DROP CONSTRAINT IF EXISTS face_embeddings_student_id_fkey;
ALTER TABLE public.face_embeddings 
  ADD CONSTRAINT face_embeddings_student_id_fkey 
  FOREIGN KEY (student_id) 
  REFERENCES public.students(id) 
  ON DELETE CASCADE;

ALTER TABLE public.attendance DROP CONSTRAINT IF EXISTS attendance_student_id_fkey;
ALTER TABLE public.attendance 
  ADD CONSTRAINT attendance_student_id_fkey 
  FOREIGN KEY (student_id) 
  REFERENCES public.students(id) 
  ON DELETE CASCADE;