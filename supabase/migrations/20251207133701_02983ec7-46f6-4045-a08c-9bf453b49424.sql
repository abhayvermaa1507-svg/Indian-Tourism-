-- Create attractions table for monuments, parks, temples, etc.
CREATE TABLE public.attractions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL, -- monument, temple, park, beach, museum, fort, palace, wildlife, cultural
  state_id UUID REFERENCES public.states(id) ON DELETE CASCADE,
  city TEXT,
  address TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  image_url TEXT,
  images TEXT[], -- Array of image URLs
  video_url TEXT,
  virtual_tour_url TEXT,
  entry_fee NUMERIC DEFAULT 0,
  timings TEXT,
  best_time_to_visit TEXT,
  highlights TEXT[],
  historical_significance TEXT,
  rating NUMERIC DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.attractions ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Attractions are viewable by everyone" 
ON public.attractions 
FOR SELECT 
USING (true);

-- Create festivals table
CREATE TABLE public.festivals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  state_id UUID REFERENCES public.states(id) ON DELETE CASCADE,
  month TEXT,
  duration TEXT,
  image_url TEXT,
  significance TEXT,
  celebrations TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.festivals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Festivals are viewable by everyone" 
ON public.festivals 
FOR SELECT 
USING (true);

-- Create cuisines table for local food
CREATE TABLE public.cuisines (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  state_id UUID REFERENCES public.states(id) ON DELETE CASCADE,
  type TEXT, -- vegetarian, non-vegetarian, street-food, dessert
  image_url TEXT,
  ingredients TEXT[],
  is_vegetarian BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.cuisines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cuisines are viewable by everyone" 
ON public.cuisines 
FOR SELECT 
USING (true);

-- Create user_favorites table for saved attractions
CREATE TABLE public.user_favorites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  attraction_id UUID REFERENCES public.attractions(id) ON DELETE CASCADE,
  state_id UUID REFERENCES public.states(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, attraction_id),
  UNIQUE(user_id, state_id)
);

-- Enable RLS
ALTER TABLE public.user_favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own favorites" 
ON public.user_favorites 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own favorites" 
ON public.user_favorites 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own favorites" 
ON public.user_favorites 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create itineraries table for AI trip planning
CREATE TABLE public.itineraries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  states TEXT[],
  days INTEGER DEFAULT 1,
  attractions UUID[],
  schedule JSONB, -- Day by day schedule
  total_budget NUMERIC,
  travel_style TEXT, -- budget, mid-range, luxury
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own itineraries" 
ON public.itineraries 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own itineraries" 
ON public.itineraries 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own itineraries" 
ON public.itineraries 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own itineraries" 
ON public.itineraries 
FOR DELETE 
USING (auth.uid() = user_id);

-- Add triggers for updated_at
CREATE TRIGGER update_attractions_updated_at
BEFORE UPDATE ON public.attractions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_itineraries_updated_at
BEFORE UPDATE ON public.itineraries
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();