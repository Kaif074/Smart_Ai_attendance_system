-- Create storage bucket for student photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'uymqmqxycciuhifnvnwa_student_images',
  'uymqmqxycciuhifnvnwa_student_images',
  true,
  1048576,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
);

-- Storage policies for student images
CREATE POLICY "Authenticated users can upload student images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'uymqmqxycciuhifnvnwa_student_images');

CREATE POLICY "Public can view student images"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'uymqmqxycciuhifnvnwa_student_images');

CREATE POLICY "Admins can delete student images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'uymqmqxycciuhifnvnwa_student_images' AND public.is_admin(auth.uid()));