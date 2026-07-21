-- Migration: Upgrade Photos Table safely for Supabase PostgreSQL
-- Description: Adds missing columns for image editing, cropping, display order, and status flags without dropping or recreating the table.
-- Requirements: Detects missing columns, preserves all existing records, and runs safely with IF NOT EXISTS.

-- 1. Focus & Layout Columns
ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS focus_point TEXT DEFAULT 'center';

-- 2. State & Filtering Flags
ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;

ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS hidden BOOLEAN DEFAULT false;

ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS archived BOOLEAN DEFAULT false;

-- 3. Display Order Column
ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

-- 4. Hero Visual Flag
ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS hero BOOLEAN DEFAULT false;

-- 5. Editor Adjustments (Brightness, Contrast, Overlay Opacity)
ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS brightness INTEGER DEFAULT 100;

ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS contrast INTEGER DEFAULT 100;

ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS overlay_opacity NUMERIC DEFAULT 0.0;

-- 6. Crop Positioning & Scale Columns
ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS crop_x NUMERIC DEFAULT 0.0;

ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS crop_y NUMERIC DEFAULT 0.0;

ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS crop_scale NUMERIC DEFAULT 1.0;

-- 7. Timestamp / Sync Column
ALTER TABLE public.photos 
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 8. Add a trigger to automatically update the updated_at timestamp when a row is edited (standard PostgreSQL / Supabase practice)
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

-- Verification query (run this to confirm table status)
-- SELECT column_name, data_type 
-- FROM information_schema.columns 
-- WHERE table_schema = 'public' AND table_name = 'photos';
