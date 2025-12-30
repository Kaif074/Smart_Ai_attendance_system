-- Restore face_embeddings table
CREATE TABLE IF NOT EXISTS public.face_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  embedding JSONB NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_face_embeddings_student_id ON public.face_embeddings(student_id);

-- Enable RLS
ALTER TABLE public.face_embeddings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for face_embeddings
CREATE POLICY "Admins have full access to face_embeddings" ON public.face_embeddings
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view their own face embeddings" ON public.face_embeddings
  FOR SELECT TO authenticated USING (
    student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid())
  );

-- Make student_id optional (for admin-added students without face data initially)
ALTER TABLE public.students ALTER COLUMN student_id DROP NOT NULL;
ALTER TABLE public.students ALTER COLUMN student_id SET DEFAULT '';