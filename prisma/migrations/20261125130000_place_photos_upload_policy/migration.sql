-- The admin check in "Admins upload place photos" read public."User", but RLS on
-- that table returns no rows to members, so every upload was blocked.
-- Use the same rule as pet-photos instead (own folder only). Saving a place
-- still checks that the user is an admin on the server.
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NULL THEN
    RAISE NOTICE 'storage.buckets not found, skipping place-photos policy';
    RETURN;
  END IF;

  DROP POLICY IF EXISTS "Admins upload place photos" ON storage.objects;

  CREATE POLICY "Admins upload place photos" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'place-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
END
$$;
