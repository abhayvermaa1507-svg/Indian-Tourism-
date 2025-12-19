-- Tourism Management System Migration
-- Adds role-based authentication, tour guides, and hotel booking functionality

-- Add user role to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS user_role TEXT DEFAULT 'tourist' CHECK (user_role IN ('tourist', 'tour_guide', 'hotel_partner', 'admin')),
ADD COLUMN IF NOT EXISTS country TEXT,
ADD COLUMN IF NOT EXISTS state TEXT,
ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT false;

-- Create tour_guides table
CREATE TABLE IF NOT EXISTS public.tour_guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  phone_verified BOOLEAN DEFAULT false,
  email TEXT NOT NULL,
  profile_photo TEXT,
  state_id UUID REFERENCES public.states(id),
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  city TEXT NOT NULL,
  nearby_monuments TEXT[], -- Array of monument/heritage building names
  monument_ids UUID[], -- Array of attraction IDs
  entry_prices JSONB DEFAULT '{}', -- {indian: 100, foreign: 500} per monument
  hourly_rate NUMERIC,
  daily_rate NUMERIC,
  languages_spoken TEXT[] DEFAULT '{}',
  years_of_experience INTEGER DEFAULT 0,
  availability_timings JSONB DEFAULT '{}', -- {monday: "9AM-5PM", tuesday: "9AM-5PM"}
  availability_status TEXT DEFAULT 'available' CHECK (availability_status IN ('available', 'busy', 'unavailable')),
  short_bio TEXT,
  historical_details TEXT, -- Important historical/travel information they can share
  rating NUMERIC DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  total_tours_completed INTEGER DEFAULT 0,
  certifications TEXT[],
  government_id TEXT, -- ID verification
  verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for tour_guides
ALTER TABLE public.tour_guides ENABLE ROW LEVEL SECURITY;

-- Tour guides can view and update their own profile
CREATE POLICY "Tour guides can view their own profile"
ON public.tour_guides
FOR SELECT
USING (auth.uid() = user_id OR true); -- Public viewable for directory

CREATE POLICY "Tour guides can insert their own profile"
ON public.tour_guides
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Tour guides can update their own profile"
ON public.tour_guides
FOR UPDATE
USING (auth.uid() = user_id);

-- Create guide_reviews table
CREATE TABLE IF NOT EXISTS public.guide_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guide_id UUID NOT NULL REFERENCES public.tour_guides(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  tour_date DATE,
  monument_visited UUID REFERENCES public.attractions(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(guide_id, user_id, tour_date)
);

ALTER TABLE public.guide_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reviews are viewable by everyone"
ON public.guide_reviews FOR SELECT USING (true);

CREATE POLICY "Users can insert their own reviews"
ON public.guide_reviews FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create guide_bookings table
CREATE TABLE IF NOT EXISTS public.guide_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guide_id UUID NOT NULL REFERENCES public.tour_guides(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  monument_id UUID REFERENCES public.attractions(id),
  booking_date DATE NOT NULL,
  booking_time TEXT,
  duration_type TEXT CHECK (duration_type IN ('hourly', 'daily')),
  number_of_hours INTEGER,
  number_of_days INTEGER DEFAULT 1,
  number_of_people INTEGER DEFAULT 1,
  total_amount NUMERIC,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  tourist_name TEXT NOT NULL,
  tourist_phone TEXT NOT NULL,
  tourist_email TEXT,
  special_requests TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.guide_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own guide bookings"
ON public.guide_bookings FOR SELECT
USING (auth.uid() = user_id OR auth.uid() IN (SELECT user_id FROM public.tour_guides WHERE id = guide_id));

CREATE POLICY "Users can create guide bookings"
ON public.guide_bookings FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Guides and users can update bookings"
ON public.guide_bookings FOR UPDATE
USING (auth.uid() = user_id OR auth.uid() IN (SELECT user_id FROM public.tour_guides WHERE id = guide_id));

-- Create hotels table
CREATE TABLE IF NOT EXISTS public.hotels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('hotel', 'homestay', 'lodge', 'guest_house', 'resort')),
  state_id UUID REFERENCES public.states(id),
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  city TEXT NOT NULL,
  exact_location TEXT,
  address TEXT NOT NULL,
  nearby_monument_ids UUID[], -- Array of nearby attraction IDs
  nearby_monuments TEXT[], -- Array of monument names
  distance_from_attractions JSONB DEFAULT '{}', -- {monument_id: "2.5 km"}
  latitude NUMERIC,
  longitude NUMERIC,
  price_per_night_min NUMERIC NOT NULL,
  price_per_night_max NUMERIC,
  room_types JSONB DEFAULT '[]', -- [{type: "deluxe", price: 2000, capacity: 2}, ...]
  total_rooms INTEGER,
  amenities TEXT[] DEFAULT '{}', -- wifi, parking, restaurant, pool, ac, etc
  check_in_time TEXT DEFAULT '2:00 PM',
  check_out_time TEXT DEFAULT '11:00 AM',
  contact_phone TEXT NOT NULL,
  contact_email TEXT,
  website TEXT,
  images TEXT[] DEFAULT '{}',
  main_image TEXT,
  description TEXT,
  rating NUMERIC DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  added_by UUID REFERENCES auth.users(id), -- Admin or hotel partner who added it
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hotels are viewable by everyone"
ON public.hotels FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins can manage hotels"
ON public.hotels FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Create hotel_reviews table
CREATE TABLE IF NOT EXISTS public.hotel_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id UUID NOT NULL REFERENCES public.hotels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  stay_date DATE,
  room_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(hotel_id, user_id, stay_date)
);

ALTER TABLE public.hotel_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hotel reviews are viewable by everyone"
ON public.hotel_reviews FOR SELECT USING (true);

CREATE POLICY "Users can insert their own hotel reviews"
ON public.hotel_reviews FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create hotel_bookings table
CREATE TABLE IF NOT EXISTS public.hotel_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id UUID NOT NULL REFERENCES public.hotels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  number_of_rooms INTEGER DEFAULT 1,
  number_of_guests INTEGER NOT NULL,
  room_type TEXT,
  total_nights INTEGER NOT NULL,
  total_amount NUMERIC,
  guest_name TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  guest_email TEXT,
  special_requests TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled')),
  booking_reference TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.hotel_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own hotel bookings"
ON public.hotel_bookings FOR SELECT
USING (auth.uid() = user_id OR auth.uid() IN (SELECT added_by FROM public.hotels WHERE id = hotel_id));

CREATE POLICY "Users can create hotel bookings"
ON public.hotel_bookings FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users and hotel partners can update bookings"
ON public.hotel_bookings FOR UPDATE
USING (auth.uid() = user_id OR auth.uid() IN (SELECT added_by FROM public.hotels WHERE id = hotel_id));

-- Create saved_guides table for tourists to save their favorite guides
CREATE TABLE IF NOT EXISTS public.saved_guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  guide_id UUID NOT NULL REFERENCES public.tour_guides(id) ON DELETE CASCADE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, guide_id)
);

ALTER TABLE public.saved_guides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own saved guides"
ON public.saved_guides FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own saved guides"
ON public.saved_guides FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own saved guides"
ON public.saved_guides FOR DELETE
USING (auth.uid() = user_id);

-- Create function to generate booking reference
CREATE OR REPLACE FUNCTION generate_booking_reference()
RETURNS TEXT AS $$
DECLARE
  ref TEXT;
BEGIN
  ref := 'BK' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 6));
  RETURN ref;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate booking reference
CREATE OR REPLACE FUNCTION set_booking_reference()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.booking_reference IS NULL THEN
    NEW.booking_reference := generate_booking_reference();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER hotel_booking_reference_trigger
BEFORE INSERT ON public.hotel_bookings
FOR EACH ROW
EXECUTE FUNCTION set_booking_reference();

-- Add updated_at triggers
CREATE TRIGGER update_tour_guides_updated_at
BEFORE UPDATE ON public.tour_guides
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_hotels_updated_at
BEFORE UPDATE ON public.hotels
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_guide_bookings_updated_at
BEFORE UPDATE ON public.guide_bookings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_hotel_bookings_updated_at
BEFORE UPDATE ON public.hotel_bookings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tour_guides_user_id ON public.tour_guides(user_id);
CREATE INDEX IF NOT EXISTS idx_tour_guides_state_id ON public.tour_guides(state_id);
CREATE INDEX IF NOT EXISTS idx_tour_guides_verified ON public.tour_guides(verified, is_active);
CREATE INDEX IF NOT EXISTS idx_guide_reviews_guide_id ON public.guide_reviews(guide_id);
CREATE INDEX IF NOT EXISTS idx_guide_bookings_guide_id ON public.guide_bookings(guide_id);
CREATE INDEX IF NOT EXISTS idx_guide_bookings_user_id ON public.guide_bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_hotels_state_id ON public.hotels(state_id);
CREATE INDEX IF NOT EXISTS idx_hotels_verified ON public.hotels(is_verified, is_active);
CREATE INDEX IF NOT EXISTS idx_hotel_reviews_hotel_id ON public.hotel_reviews(hotel_id);
CREATE INDEX IF NOT EXISTS idx_hotel_bookings_hotel_id ON public.hotel_bookings(hotel_id);
CREATE INDEX IF NOT EXISTS idx_hotel_bookings_user_id ON public.hotel_bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_guides_user_id ON public.saved_guides(user_id);

-- Function to update guide rating
CREATE OR REPLACE FUNCTION update_guide_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.tour_guides
  SET 
    rating = (SELECT COALESCE(AVG(rating), 0) FROM public.guide_reviews WHERE guide_id = NEW.guide_id),
    total_reviews = (SELECT COUNT(*) FROM public.guide_reviews WHERE guide_id = NEW.guide_id)
  WHERE id = NEW.guide_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER guide_review_rating_trigger
AFTER INSERT ON public.guide_reviews
FOR EACH ROW
EXECUTE FUNCTION update_guide_rating();

-- Function to update hotel rating
CREATE OR REPLACE FUNCTION update_hotel_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.hotels
  SET 
    rating = (SELECT COALESCE(AVG(rating), 0) FROM public.hotel_reviews WHERE hotel_id = NEW.hotel_id),
    total_reviews = (SELECT COUNT(*) FROM public.hotel_reviews WHERE hotel_id = NEW.hotel_id)
  WHERE id = NEW.hotel_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER hotel_review_rating_trigger
AFTER INSERT ON public.hotel_reviews
FOR EACH ROW
EXECUTE FUNCTION update_hotel_rating();
