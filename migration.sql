-- ========================================================================
-- SUPABASE SAFE UPGRADE MIGRATION
-- ========================================================================
-- Description: Safely upgrades your existing Supabase tables and storage
--              to match the latest portfolio exhibition capabilities, 
--              including image cropping, adjustment attributes, focus points,
--              metadata synchronization, and public RLS policies.
--
-- Features:
--   - Never drops any tables (keeps all existing records intact).
--   - Uses ALTER TABLE ... ADD COLUMN IF NOT EXISTS.
--   - Provisions the public 'photos' bucket if not already configured.
--   - Configures permissive and robust Row-Level Security (RLS) policies.
--   - Force-reloads the PostgREST schema cache to apply changes immediately.
-- ========================================================================

-- 1. Create tables if they do not exist
CREATE TABLE IF NOT EXISTS public.photos (
    id TEXT PRIMARY KEY,
    title TEXT,
    category TEXT,
    location TEXT,
    description TEXT,
    date TEXT,
    featured BOOLEAN DEFAULT false,
    alt_text TEXT,
    camera TEXT,
    lens TEXT,
    shutter TEXT,
    aperture TEXT,
    iso INTEGER,
    focal_length TEXT,
    tags TEXT,
    collections TEXT,
    image_url TEXT,
    image_size TEXT,
    upload_date TEXT,
    status TEXT DEFAULT 'published',
    copyright TEXT,
    watermark_enabled BOOLEAN DEFAULT false,
    views INTEGER DEFAULT 0,
    subtitle TEXT,
    country TEXT,
    city TEXT,
    rating INTEGER DEFAULT 3,
    favorite BOOLEAN DEFAULT false,
    last_edited TEXT,
    filename TEXT,
    focus_point TEXT DEFAULT 'center',
    exif TEXT,
    crop_x NUMERIC DEFAULT 0.0,
    crop_y NUMERIC DEFAULT 0.0,
    crop_scale NUMERIC DEFAULT 1.0,
    brightness INTEGER DEFAULT 100,
    contrast INTEGER DEFAULT 100,
    overlay_opacity NUMERIC DEFAULT 0.0,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.settings (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- 2. Safely upgrade public.photos with any missing columns
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS id TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS location TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS date TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS alt_text TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS camera TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS lens TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS shutter TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS aperture TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS iso INTEGER;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS focal_length TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS tags TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS collections TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS image_size TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS upload_date TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'published';
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS copyright TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS watermark_enabled BOOLEAN DEFAULT false;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS views INTEGER DEFAULT 0;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS subtitle TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS country TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS rating INTEGER DEFAULT 3;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS favorite BOOLEAN DEFAULT false;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS last_edited TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS filename TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS focus_point TEXT DEFAULT 'center';
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS exif TEXT;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS crop_x NUMERIC DEFAULT 0.0;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS crop_y NUMERIC DEFAULT 0.0;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS crop_scale NUMERIC DEFAULT 1.0;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS brightness INTEGER DEFAULT 100;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS contrast INTEGER DEFAULT 100;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS overlay_opacity NUMERIC DEFAULT 0.0;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();


-- 3. Safely upgrade public.settings with any missing columns
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS key TEXT;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS value TEXT;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();


-- 4. Enable Row-Level Security (RLS) on database tables
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;


-- 5. Establish permissive and secure database RLS policies
-- Photos: Public Select
DROP POLICY IF EXISTS "Allow public read of photos" ON public.photos;
CREATE POLICY "Allow public read of photos" ON public.photos 
    FOR SELECT TO public USING (true);

-- Photos: Public Insert
DROP POLICY IF EXISTS "Allow public insert of photos" ON public.photos;
CREATE POLICY "Allow public insert of photos" ON public.photos 
    FOR INSERT TO public WITH CHECK (true);

-- Photos: Public Update
DROP POLICY IF EXISTS "Allow public update of photos" ON public.photos;
CREATE POLICY "Allow public update of photos" ON public.photos 
    FOR UPDATE TO public USING (true) WITH CHECK (true);

-- Photos: Public Delete
DROP POLICY IF EXISTS "Allow public delete of photos" ON public.photos;
CREATE POLICY "Allow public delete of photos" ON public.photos 
    FOR DELETE TO public USING (true);

-- Settings: Public Select
DROP POLICY IF EXISTS "Allow public read of settings" ON public.settings;
CREATE POLICY "Allow public read of settings" ON public.settings 
    FOR SELECT TO public USING (true);

-- Settings: Public Write (Select/Insert/Update/Delete)
DROP POLICY IF EXISTS "Allow public write of settings" ON public.settings;
CREATE POLICY "Allow public write of settings" ON public.settings 
    FOR ALL TO public USING (true) WITH CHECK (true);


-- 6. Setup automatic timestamp trigger on photos update
CREATE OR REPLACE FUNCTION public.set_current_timestamp_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_photos_updated_at ON public.photos;
CREATE TRIGGER set_photos_updated_at
    BEFORE UPDATE ON public.photos
    FOR EACH ROW
    EXECUTE FUNCTION public.set_current_timestamp_updated_at();


-- 7. Storage Bucket Setup: Create public 'photos' bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('photos', 'photos', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg'])
ON CONFLICT (id) DO UPDATE SET public = true;


-- 8. Enable RLS on storage objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;


-- 9. Setup permissive storage object access policies
-- Storage: Public Select
DROP POLICY IF EXISTS "Allow public select on photos bucket" ON storage.objects;
CREATE POLICY "Allow public select on photos bucket" ON storage.objects 
    FOR SELECT TO public USING (bucket_id = 'photos');

-- Storage: Public Insert
DROP POLICY IF EXISTS "Allow public insert on photos bucket" ON storage.objects;
CREATE POLICY "Allow public insert on photos bucket" ON storage.objects 
    FOR INSERT TO public WITH CHECK (bucket_id = 'photos');

-- Storage: Public Update
DROP POLICY IF EXISTS "Allow public update on photos bucket" ON storage.objects;
CREATE POLICY "Allow public update on photos bucket" ON storage.objects 
    FOR UPDATE TO public USING (bucket_id = 'photos') WITH CHECK (bucket_id = 'photos');

-- Storage: Public Delete
DROP POLICY IF EXISTS "Allow public delete on photos bucket" ON storage.objects;
CREATE POLICY "Allow public delete on photos bucket" ON storage.objects 
    FOR DELETE TO public USING (bucket_id = 'photos');


-- 10. Refresh PostgREST Schema Cache
-- This informs Supabase's API layer of the newly created columns immediately!
NOTIFY pgrst, 'reload schema';
