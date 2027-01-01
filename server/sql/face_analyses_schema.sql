-- Run before enabling optional Face Analysis history. No portrait or landmarks.
BEGIN;
CREATE TABLE IF NOT EXISTS public.face_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  face_shape TEXT NOT NULL,
  style_profile JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Keep pre-existing reports intact, but exclude them from the new summary UI.
ALTER TABLE public.face_analyses ADD COLUMN IF NOT EXISTS style_profile JSONB;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'face_analyses' AND column_name = 'overall_score') THEN
    ALTER TABLE public.face_analyses ALTER COLUMN overall_score DROP NOT NULL;
  END IF;
END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_face_analyses_user_id ON public.face_analyses (user_id);
CREATE INDEX IF NOT EXISTS idx_face_analyses_created_at ON public.face_analyses (created_at DESC);

-- RLS
ALTER TABLE public.face_analyses ENABLE ROW LEVEL SECURITY;

-- Reports are created exclusively by the authenticated server endpoint.
DROP POLICY IF EXISTS "Users can insert own face analyses" ON public.face_analyses;
DROP POLICY IF EXISTS "Users can view own face analyses" ON public.face_analyses;
CREATE POLICY "Users can view own face analyses"
  ON public.face_analyses FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
COMMIT;
