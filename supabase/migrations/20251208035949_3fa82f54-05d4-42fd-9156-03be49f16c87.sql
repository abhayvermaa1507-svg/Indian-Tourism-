-- Create app_role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- Create user_roles table for secure role management
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS policies for user_roles
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
ON public.user_roles
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage roles"
ON public.user_roles
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Create transport_routes table for travel planning with fallback data
CREATE TABLE public.transport_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_state_id uuid REFERENCES public.states(id),
  to_state_id uuid REFERENCES public.states(id),
  from_city TEXT NOT NULL,
  to_city TEXT NOT NULL,
  transport_mode TEXT NOT NULL CHECK (transport_mode IN ('train', 'flight', 'bus', 'car', 'bike', 'taxi', 'walking')),
  distance_km NUMERIC,
  duration_hours NUMERIC,
  estimated_price_min NUMERIC,
  estimated_price_max NUMERIC,
  frequency TEXT,
  route_details JSONB DEFAULT '{}',
  is_sample_data BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.transport_routes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Transport routes are viewable by everyone"
ON public.transport_routes
FOR SELECT
USING (true);

-- Create travel_history table
CREATE TABLE public.travel_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  state_id uuid REFERENCES public.states(id),
  attraction_id uuid REFERENCES public.attractions(id),
  visited_at DATE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  notes TEXT,
  photos TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.travel_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own travel history"
ON public.travel_history
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own travel history"
ON public.travel_history
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own travel history"
ON public.travel_history
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own travel history"
ON public.travel_history
FOR DELETE
USING (auth.uid() = user_id);

-- Add travel preferences to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS interests TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS visited_states TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS budget_preference TEXT DEFAULT 'moderate' CHECK (budget_preference IN ('budget', 'moderate', 'luxury'));

-- Create ai_itineraries table for AI-generated trip plans
CREATE TABLE public.ai_itineraries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  destination_states uuid[],
  duration_days INTEGER NOT NULL,
  budget_range TEXT,
  travel_style TEXT,
  itinerary_data JSONB NOT NULL,
  estimated_cost NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_itineraries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own AI itineraries"
ON public.ai_itineraries
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own AI itineraries"
ON public.ai_itineraries
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own AI itineraries"
ON public.ai_itineraries
FOR DELETE
USING (auth.uid() = user_id);