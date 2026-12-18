-- Public bucket for place photos, with the same limits as pet-photos
-- (JPG / PNG, max 5 MB). Only admins add places, so only admins can upload,
-- and each admin manages files in their own folder:
-- place-photos/{userId}/{fileName}
--
-- The block runs only when Supabase Storage exists. Prisma's shadow database
-- has no "storage" schema, so the check keeps this migration safe there.
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NULL THEN
    RAISE NOTICE 'storage.buckets not found, skipping place-photos bucket';
    RETURN;
  END IF;

  INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  VALUES ('place-photos', 'place-photos', true, 5242880, ARRAY['image/jpeg', 'image/png'])
  ON CONFLICT (id) DO NOTHING;

  CREATE POLICY "Admins upload place photos" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'place-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
    AND EXISTS (
      SELECT 1 FROM public."User"
      WHERE id = (SELECT auth.uid()) AND role = 'ADMIN'
    )
  );

  CREATE POLICY "Admins inspect own place photos" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'place-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

  CREATE POLICY "Admins remove own place photos" ON storage.objects
  FOR DELETE TO authenticated USING (
    bucket_id = 'place-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
END
$$;
