CREATE TABLE IF NOT EXISTS public.hero_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) <= 255),
  storage_path text NOT NULL UNIQUE,
  thumbnail_path text NOT NULL UNIQUE,
  sort_order integer NOT NULL UNIQUE CHECK (sort_order >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.hero_images ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.hero_images TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.hero_images TO authenticated;

DROP POLICY IF EXISTS "Hero images are public" ON public.hero_images;
CREATE POLICY "Hero images are public"
  ON public.hero_images
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users manage hero images" ON public.hero_images;
CREATE POLICY "Authenticated users manage hero images"
  ON public.hero_images
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

INSERT INTO storage.buckets (id, name, public)
VALUES ('image images', 'image images', true)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public;

DROP POLICY IF EXISTS "Public can read hero images" ON storage.objects;
CREATE POLICY "Public can read hero images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'image images');

DROP POLICY IF EXISTS "Authenticated users upload hero images" ON storage.objects;
CREATE POLICY "Authenticated users upload hero images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'image images');

DROP POLICY IF EXISTS "Authenticated users update hero images" ON storage.objects;
CREATE POLICY "Authenticated users update hero images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'image images')
  WITH CHECK (bucket_id = 'image images');

DROP POLICY IF EXISTS "Authenticated users delete hero images" ON storage.objects;
CREATE POLICY "Authenticated users delete hero images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'image images');

NOTIFY pgrst, 'reload schema';
