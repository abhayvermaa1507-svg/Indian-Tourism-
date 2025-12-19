export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      ai_itineraries: {
        Row: {
          budget_range: string | null
          created_at: string
          destination_states: string[] | null
          duration_days: number
          estimated_cost: number | null
          id: string
          itinerary_data: Json
          title: string
          travel_style: string | null
          user_id: string
        }
        Insert: {
          budget_range?: string | null
          created_at?: string
          destination_states?: string[] | null
          duration_days: number
          estimated_cost?: number | null
          id?: string
          itinerary_data: Json
          title: string
          travel_style?: string | null
          user_id: string
        }
        Update: {
          budget_range?: string | null
          created_at?: string
          destination_states?: string[] | null
          duration_days?: number
          estimated_cost?: number | null
          id?: string
          itinerary_data?: Json
          title?: string
          travel_style?: string | null
          user_id?: string
        }
        Relationships: []
      }
      attractions: {
        Row: {
          address: string | null
          best_time_to_visit: string | null
          city: string | null
          created_at: string
          description: string | null
          entry_fee: number | null
          highlights: string[] | null
          historical_significance: string | null
          id: string
          image_url: string | null
          images: string[] | null
          latitude: number | null
          longitude: number | null
          name: string
          rating: number | null
          state_id: string | null
          timings: string | null
          total_reviews: number | null
          type: string
          updated_at: string
          video_url: string | null
          virtual_tour_url: string | null
        }
        Insert: {
          address?: string | null
          best_time_to_visit?: string | null
          city?: string | null
          created_at?: string
          description?: string | null
          entry_fee?: number | null
          highlights?: string[] | null
          historical_significance?: string | null
          id?: string
          image_url?: string | null
          images?: string[] | null
          latitude?: number | null
          longitude?: number | null
          name: string
          rating?: number | null
          state_id?: string | null
          timings?: string | null
          total_reviews?: number | null
          type: string
          updated_at?: string
          video_url?: string | null
          virtual_tour_url?: string | null
        }
        Update: {
          address?: string | null
          best_time_to_visit?: string | null
          city?: string | null
          created_at?: string
          description?: string | null
          entry_fee?: number | null
          highlights?: string[] | null
          historical_significance?: string | null
          id?: string
          image_url?: string | null
          images?: string[] | null
          latitude?: number | null
          longitude?: number | null
          name?: string
          rating?: number | null
          state_id?: string | null
          timings?: string | null
          total_reviews?: number | null
          type?: string
          updated_at?: string
          video_url?: string | null
          virtual_tour_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attractions_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      cuisines: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          ingredients: string[] | null
          is_vegetarian: boolean | null
          name: string
          state_id: string | null
          type: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          ingredients?: string[] | null
          is_vegetarian?: boolean | null
          name: string
          state_id?: string | null
          type?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          ingredients?: string[] | null
          is_vegetarian?: boolean | null
          name?: string
          state_id?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cuisines_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      festivals: {
        Row: {
          celebrations: string[] | null
          created_at: string
          description: string | null
          duration: string | null
          id: string
          image_url: string | null
          month: string | null
          name: string
          significance: string | null
          state_id: string | null
        }
        Insert: {
          celebrations?: string[] | null
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          image_url?: string | null
          month?: string | null
          name: string
          significance?: string | null
          state_id?: string | null
        }
        Update: {
          celebrations?: string[] | null
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          image_url?: string | null
          month?: string | null
          name?: string
          significance?: string | null
          state_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "festivals_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      itineraries: {
        Row: {
          attractions: string[] | null
          created_at: string
          days: number | null
          description: string | null
          id: string
          schedule: Json | null
          states: string[] | null
          title: string
          total_budget: number | null
          travel_style: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          attractions?: string[] | null
          created_at?: string
          days?: number | null
          description?: string | null
          id?: string
          schedule?: Json | null
          states?: string[] | null
          title: string
          total_budget?: number | null
          travel_style?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          attractions?: string[] | null
          created_at?: string
          days?: number | null
          description?: string | null
          id?: string
          schedule?: Json | null
          states?: string[] | null
          title?: string
          total_budget?: number | null
          travel_style?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          budget_preference: string | null
          created_at: string
          favorite_states: string[] | null
          full_name: string | null
          id: string
          interests: string[] | null
          phone: string | null
          preferred_language: string | null
          travel_preferences: Json | null
          updated_at: string
          user_id: string
          visited_states: string[] | null
          user_role: string
          country: string | null
          state: string | null
          email_verified: boolean
          phone_verified: boolean
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          budget_preference?: string | null
          created_at?: string
          favorite_states?: string[] | null
          full_name?: string | null
          id?: string
          interests?: string[] | null
          phone?: string | null
          preferred_language?: string | null
          travel_preferences?: Json | null
          updated_at?: string
          user_id: string
          visited_states?: string[] | null
          user_role?: string
          country?: string | null
          state?: string | null
          email_verified?: boolean
          phone_verified?: boolean
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          budget_preference?: string | null
          created_at?: string
          favorite_states?: string[] | null
          full_name?: string | null
          id?: string
          interests?: string[] | null
          phone?: string | null
          preferred_language?: string | null
          travel_preferences?: Json | null
          updated_at?: string
          user_id?: string
          visited_states?: string[] | null
          user_role?: string
          country?: string | null
          state?: string | null
          email_verified?: boolean
          phone_verified?: boolean
        }
        Relationships: []
      }
      saved_places: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          place_name: string
          state_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          place_name: string
          state_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          place_name?: string
          state_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_places_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      states: {
        Row: {
          area_sq_km: string | null
          best_time_to_visit: string | null
          capital: string | null
          category: string | null
          created_at: string
          description: string | null
          highlights: string[] | null
          id: string
          image_url: string | null
          languages: string[] | null
          latitude: number | null
          longitude: number | null
          name: string
          population: string | null
          region: string | null
        }
        Insert: {
          area_sq_km?: string | null
          best_time_to_visit?: string | null
          capital?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          highlights?: string[] | null
          id?: string
          image_url?: string | null
          languages?: string[] | null
          latitude?: number | null
          longitude?: number | null
          name: string
          population?: string | null
          region?: string | null
        }
        Update: {
          area_sq_km?: string | null
          best_time_to_visit?: string | null
          capital?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          highlights?: string[] | null
          id?: string
          image_url?: string | null
          languages?: string[] | null
          latitude?: number | null
          longitude?: number | null
          name?: string
          population?: string | null
          region?: string | null
        }
        Relationships: []
      }
      traditional_clothing: {
        Row: {
          created_at: string
          description: string | null
          gender: string | null
          id: string
          image_url: string | null
          material: string | null
          name: string
          occasion: string | null
          region: string | null
          state_id: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          gender?: string | null
          id?: string
          image_url?: string | null
          material?: string | null
          name: string
          occasion?: string | null
          region?: string | null
          state_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          gender?: string | null
          id?: string
          image_url?: string | null
          material?: string | null
          name?: string
          occasion?: string | null
          region?: string | null
          state_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "traditional_clothing_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_routes: {
        Row: {
          created_at: string
          distance_km: number | null
          duration_hours: number | null
          estimated_price_max: number | null
          estimated_price_min: number | null
          frequency: string | null
          from_city: string
          from_state_id: string | null
          id: string
          is_sample_data: boolean | null
          route_details: Json | null
          to_city: string
          to_state_id: string | null
          transport_mode: string
        }
        Insert: {
          created_at?: string
          distance_km?: number | null
          duration_hours?: number | null
          estimated_price_max?: number | null
          estimated_price_min?: number | null
          frequency?: string | null
          from_city: string
          from_state_id?: string | null
          id?: string
          is_sample_data?: boolean | null
          route_details?: Json | null
          to_city: string
          to_state_id?: string | null
          transport_mode: string
        }
        Update: {
          created_at?: string
          distance_km?: number | null
          duration_hours?: number | null
          estimated_price_max?: number | null
          estimated_price_min?: number | null
          frequency?: string | null
          from_city?: string
          from_state_id?: string | null
          id?: string
          is_sample_data?: boolean | null
          route_details?: Json | null
          to_city?: string
          to_state_id?: string | null
          transport_mode?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_routes_from_state_id_fkey"
            columns: ["from_state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transport_routes_to_state_id_fkey"
            columns: ["to_state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      travel_history: {
        Row: {
          attraction_id: string | null
          created_at: string
          id: string
          notes: string | null
          photos: string[] | null
          rating: number | null
          state_id: string | null
          user_id: string
          visited_at: string | null
        }
        Insert: {
          attraction_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          photos?: string[] | null
          rating?: number | null
          state_id?: string | null
          user_id: string
          visited_at?: string | null
        }
        Update: {
          attraction_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          photos?: string[] | null
          rating?: number | null
          state_id?: string | null
          user_id?: string
          visited_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "travel_history_attraction_id_fkey"
            columns: ["attraction_id"]
            isOneToOne: false
            referencedRelation: "attractions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "travel_history_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      user_favorites: {
        Row: {
          attraction_id: string | null
          created_at: string
          id: string
          state_id: string | null
          user_id: string
        }
        Insert: {
          attraction_id?: string | null
          created_at?: string
          id?: string
          state_id?: string | null
          user_id: string
        }
        Update: {
          attraction_id?: string | null
          created_at?: string
          id?: string
          state_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_favorites_attraction_id_fkey"
            columns: ["attraction_id"]
            isOneToOne: false
            referencedRelation: "attractions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_favorites_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      tour_guides: {
        Row: {
          id: string
          user_id: string
          full_name: string
          phone: string
          phone_verified: boolean
          email: string
          profile_photo: string | null
          state_id: string | null
          state: string
          district: string
          city: string
          nearby_monuments: string[] | null
          monument_ids: string[] | null
          entry_prices: Json | null
          hourly_rate: number | null
          daily_rate: number | null
          languages_spoken: string[] | null
          years_of_experience: number
          availability_timings: Json | null
          availability_status: string
          short_bio: string | null
          historical_details: string | null
          rating: number
          total_reviews: number
          total_tours_completed: number
          certifications: string[] | null
          government_id: string | null
          verified: boolean
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          full_name: string
          phone: string
          phone_verified?: boolean
          email: string
          profile_photo?: string | null
          state_id?: string | null
          state: string
          district: string
          city: string
          nearby_monuments?: string[] | null
          monument_ids?: string[] | null
          entry_prices?: Json | null
          hourly_rate?: number | null
          daily_rate?: number | null
          languages_spoken?: string[] | null
          years_of_experience?: number
          availability_timings?: Json | null
          availability_status?: string
          short_bio?: string | null
          historical_details?: string | null
          rating?: number
          total_reviews?: number
          total_tours_completed?: number
          certifications?: string[] | null
          government_id?: string | null
          verified?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          full_name?: string
          phone?: string
          phone_verified?: boolean
          email?: string
          profile_photo?: string | null
          state_id?: string | null
          state?: string
          district?: string
          city?: string
          nearby_monuments?: string[] | null
          monument_ids?: string[] | null
          entry_prices?: Json | null
          hourly_rate?: number | null
          daily_rate?: number | null
          languages_spoken?: string[] | null
          years_of_experience?: number
          availability_timings?: Json | null
          availability_status?: string
          short_bio?: string | null
          historical_details?: string | null
          rating?: number
          total_reviews?: number
          total_tours_completed?: number
          certifications?: string[] | null
          government_id?: string | null
          verified?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_guides_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          }
        ]
      }
      guide_reviews: {
        Row: {
          id: string
          guide_id: string
          user_id: string
          rating: number
          review_text: string | null
          tour_date: string | null
          monument_visited: string | null
          created_at: string
        }
        Insert: {
          id?: string
          guide_id: string
          user_id: string
          rating: number
          review_text?: string | null
          tour_date?: string | null
          monument_visited?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          guide_id?: string
          user_id?: string
          rating?: number
          review_text?: string | null
          tour_date?: string | null
          monument_visited?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guide_reviews_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "tour_guides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guide_reviews_monument_visited_fkey"
            columns: ["monument_visited"]
            isOneToOne: false
            referencedRelation: "attractions"
            referencedColumns: ["id"]
          }
        ]
      }
      guide_bookings: {
        Row: {
          id: string
          guide_id: string
          user_id: string
          monument_id: string | null
          booking_date: string
          booking_time: string | null
          duration_type: string | null
          number_of_hours: number | null
          number_of_days: number
          number_of_people: number
          total_amount: number | null
          status: string
          tourist_name: string
          tourist_phone: string
          tourist_email: string | null
          special_requests: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          guide_id: string
          user_id: string
          monument_id?: string | null
          booking_date: string
          booking_time?: string | null
          duration_type?: string | null
          number_of_hours?: number | null
          number_of_days?: number
          number_of_people?: number
          total_amount?: number | null
          status?: string
          tourist_name: string
          tourist_phone: string
          tourist_email?: string | null
          special_requests?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          guide_id?: string
          user_id?: string
          monument_id?: string | null
          booking_date?: string
          booking_time?: string | null
          duration_type?: string | null
          number_of_hours?: number | null
          number_of_days?: number
          number_of_people?: number
          total_amount?: number | null
          status?: string
          tourist_name?: string
          tourist_phone?: string
          tourist_email?: string | null
          special_requests?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guide_bookings_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "tour_guides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guide_bookings_monument_id_fkey"
            columns: ["monument_id"]
            isOneToOne: false
            referencedRelation: "attractions"
            referencedColumns: ["id"]
          }
        ]
      }
      hotels: {
        Row: {
          id: string
          name: string
          type: string
          state_id: string | null
          state: string
          district: string
          city: string
          exact_location: string | null
          address: string
          nearby_monument_ids: string[] | null
          nearby_monuments: string[] | null
          distance_from_attractions: Json | null
          latitude: number | null
          longitude: number | null
          price_per_night_min: number
          price_per_night_max: number | null
          room_types: Json | null
          total_rooms: number | null
          amenities: string[] | null
          check_in_time: string
          check_out_time: string
          contact_phone: string
          contact_email: string | null
          website: string | null
          images: string[] | null
          main_image: string | null
          description: string | null
          rating: number
          total_reviews: number
          is_verified: boolean
          is_active: boolean
          added_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          type: string
          state_id?: string | null
          state: string
          district: string
          city: string
          exact_location?: string | null
          address: string
          nearby_monument_ids?: string[] | null
          nearby_monuments?: string[] | null
          distance_from_attractions?: Json | null
          latitude?: number | null
          longitude?: number | null
          price_per_night_min: number
          price_per_night_max?: number | null
          room_types?: Json | null
          total_rooms?: number | null
          amenities?: string[] | null
          check_in_time?: string
          check_out_time?: string
          contact_phone: string
          contact_email?: string | null
          website?: string | null
          images?: string[] | null
          main_image?: string | null
          description?: string | null
          rating?: number
          total_reviews?: number
          is_verified?: boolean
          is_active?: boolean
          added_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: string
          state_id?: string | null
          state?: string
          district?: string
          city?: string
          exact_location?: string | null
          address?: string
          nearby_monument_ids?: string[] | null
          nearby_monuments?: string[] | null
          distance_from_attractions?: Json | null
          latitude?: number | null
          longitude?: number | null
          price_per_night_min?: number
          price_per_night_max?: number | null
          room_types?: Json | null
          total_rooms?: number | null
          amenities?: string[] | null
          check_in_time?: string
          check_out_time?: string
          contact_phone?: string
          contact_email?: string | null
          website?: string | null
          images?: string[] | null
          main_image?: string | null
          description?: string | null
          rating?: number
          total_reviews?: number
          is_verified?: boolean
          is_active?: boolean
          added_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hotels_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          }
        ]
      }
      hotel_reviews: {
        Row: {
          id: string
          hotel_id: string
          user_id: string
          rating: number
          review_text: string | null
          stay_date: string | null
          room_type: string | null
          created_at: string
        }
        Insert: {
          id?: string
          hotel_id: string
          user_id: string
          rating: number
          review_text?: string | null
          stay_date?: string | null
          room_type?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          hotel_id?: string
          user_id?: string
          rating?: number
          review_text?: string | null
          stay_date?: string | null
          room_type?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hotel_reviews_hotel_id_fkey"
            columns: ["hotel_id"]
            isOneToOne: false
            referencedRelation: "hotels"
            referencedColumns: ["id"]
          }
        ]
      }
      hotel_bookings: {
        Row: {
          id: string
          hotel_id: string
          user_id: string
          check_in_date: string
          check_out_date: string
          number_of_rooms: number
          number_of_guests: number
          room_type: string | null
          total_nights: number
          total_amount: number | null
          guest_name: string
          guest_phone: string
          guest_email: string | null
          special_requests: string | null
          status: string
          booking_reference: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          hotel_id: string
          user_id: string
          check_in_date: string
          check_out_date: string
          number_of_rooms?: number
          number_of_guests: number
          room_type?: string | null
          total_nights: number
          total_amount?: number | null
          guest_name: string
          guest_phone: string
          guest_email?: string | null
          special_requests?: string | null
          status?: string
          booking_reference?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          hotel_id?: string
          user_id?: string
          check_in_date?: string
          check_out_date?: string
          number_of_rooms?: number
          number_of_guests?: number
          room_type?: string | null
          total_nights?: number
          total_amount?: number | null
          guest_name?: string
          guest_phone?: string
          guest_email?: string | null
          special_requests?: string | null
          status?: string
          booking_reference?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hotel_bookings_hotel_id_fkey"
            columns: ["hotel_id"]
            isOneToOne: false
            referencedRelation: "hotels"
            referencedColumns: ["id"]
          }
        ]
      }
      saved_guides: {
        Row: {
          id: string
          user_id: string
          guide_id: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          guide_id: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          guide_id?: string
          notes?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_guides_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "tour_guides"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
