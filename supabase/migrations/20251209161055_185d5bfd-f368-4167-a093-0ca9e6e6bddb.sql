-- Create table for traditional clothing
CREATE TABLE public.traditional_clothing (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  state_id UUID REFERENCES public.states(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  gender TEXT DEFAULT 'unisex', -- male, female, unisex
  occasion TEXT, -- casual, festival, wedding, religious
  image_url TEXT,
  material TEXT,
  region TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.traditional_clothing ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access
CREATE POLICY "Traditional clothing is viewable by everyone"
ON public.traditional_clothing
FOR SELECT
USING (true);

-- Add region and category columns to states for categorization
ALTER TABLE public.states 
ADD COLUMN IF NOT EXISTS region TEXT,
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'state',
ADD COLUMN IF NOT EXISTS population TEXT,
ADD COLUMN IF NOT EXISTS area_sq_km TEXT,
ADD COLUMN IF NOT EXISTS languages TEXT[];

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_attractions_state_id ON public.attractions(state_id);
CREATE INDEX IF NOT EXISTS idx_cuisines_state_id ON public.cuisines(state_id);
CREATE INDEX IF NOT EXISTS idx_festivals_state_id ON public.festivals(state_id);
CREATE INDEX IF NOT EXISTS idx_traditional_clothing_state_id ON public.traditional_clothing(state_id);