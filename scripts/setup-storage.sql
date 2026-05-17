-- Supabase Storage Setup Script
-- Run this in your Supabase SQL Editor to set up storage buckets and policies

-- ============================================
-- 1. CREATE STORAGE BUCKETS
-- ============================================

-- Create team-files bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'team-files',
  'team-files',
  true,
  52428800, -- 50MB
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/zip',
    'text/plain',
    'video/mp4',
    'video/webm'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Create avatars bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Create project-files bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'project-files',
  'project-files',
  true,
  104857600, -- 100MB
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'video/mp4',
    'video/webm',
    'application/zip'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- 2. STORAGE POLICIES FOR TEAM FILES
-- ============================================

-- Allow authenticated users to upload team files
CREATE POLICY "Authenticated users can upload team files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'team-files' AND
  (storage.foldername(name))[1] = 'teams'
);

-- Allow authenticated users to view team files
CREATE POLICY "Authenticated users can view team files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'team-files');

-- Allow users to delete their own uploaded files
CREATE POLICY "Users can delete their own team files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'team-files' AND
  owner = auth.uid()
);

-- Allow team members to update file metadata
CREATE POLICY "Team members can update file metadata"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'team-files' AND
  owner = auth.uid()
);

-- ============================================
-- 3. STORAGE POLICIES FOR AVATARS
-- ============================================

-- Allow authenticated users to upload avatars
CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = 'users' AND
  (storage.foldername(name))[2] = auth.uid()::text
);

-- Allow public to view avatars
CREATE POLICY "Anyone can view avatars"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Allow users to delete their own avatar
CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[2] = auth.uid()::text
);

-- Allow users to update their own avatar
CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[2] = auth.uid()::text
);

-- ============================================
-- 4. STORAGE POLICIES FOR PROJECT FILES
-- ============================================

-- Allow authenticated users to upload project files
CREATE POLICY "Authenticated users can upload project files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'project-files' AND
  (storage.foldername(name))[1] = 'projects'
);

-- Allow public to view project files
CREATE POLICY "Anyone can view project files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'project-files');

-- Allow users to delete their own project files
CREATE POLICY "Users can delete their own project files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'project-files' AND
  owner = auth.uid()
);

-- ============================================
-- 5. HELPER FUNCTIONS
-- ============================================

-- Function to get file size in human-readable format
CREATE OR REPLACE FUNCTION format_file_size(size_bytes BIGINT)
RETURNS TEXT AS $$
DECLARE
  sizes TEXT[] := ARRAY['Bytes', 'KB', 'MB', 'GB', 'TB'];
  i INTEGER := 1;
  size NUMERIC := size_bytes;
BEGIN
  WHILE size >= 1024 AND i < array_length(sizes, 1) LOOP
    size := size / 1024;
    i := i + 1;
  END LOOP;
  
  RETURN ROUND(size, 2) || ' ' || sizes[i];
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to check if user is team member
CREATE OR REPLACE FUNCTION is_team_member(team_id UUID, user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM team_members
    WHERE team_id = team_id AND user_id = user_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 6. VERIFICATION QUERIES
-- ============================================

-- Verify buckets were created
SELECT id, name, public, file_size_limit
FROM storage.buckets
WHERE id IN ('team-files', 'avatars', 'project-files');

-- Verify policies were created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'storage' AND tablename = 'objects'
ORDER BY policyname;

-- ============================================
-- NOTES
-- ============================================

/*
After running this script:

1. Verify buckets in Supabase Dashboard:
   - Go to Storage section
   - Check that all three buckets exist
   - Verify file size limits

2. Test file upload:
   - Try uploading a file through your app
   - Check that policies are working correctly

3. Monitor storage usage:
   - Set up alerts for storage limits
   - Implement cleanup for old files

4. Security considerations:
   - Review policies regularly
   - Implement rate limiting
   - Monitor for abuse

5. Backup strategy:
   - Set up automated backups
   - Test restore procedures
   - Document recovery process
*/

-- Made with Bob
