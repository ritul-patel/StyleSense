-- StyleSense face analysis schema (Supabase/PostgreSQL)
-- Creates the face_analyses table for storing AI face analysis results.
-- Run this in your database before using the /api/v1/face-analysis endpoints.

CREATE TABLE IF NOT EXISTS public.face_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url TEXT,
  face_shape TEXT,
  symmetry_score NUMERIC CHECK (symmetry_score >= 0 AND symmetry_score <= 100),
  golden_ratio_score NUMERIC CHECK (golden_ratio_score >= 0 AND golden_ratio_score <= 100),
  overall_score NUMERIC NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
  eye_data JSONB,
  eyebrow_data JSONB,
  nose_data JSONB,
  lips_data JSONB,
  jaw_data JSONB,
  forehead_data JSONB,
  hairline_data JSONB,
  skin_quality JSONB,
  proportions JSONB,
  hairstyle_recommendations JSONB,
  beard_recommendations JSONB,
  glasses_recommendations JSONB,
  strengths JSONB,
  style_suggestions JSONB,
  ai_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.face_analyses
  ADD COLUMN IF NOT EXISTS confidence numeric CHECK (confidence BETWEEN 0 AND 100),
  ADD COLUMN IF NOT EXISTS chin_data jsonb;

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
