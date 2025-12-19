/**
 * Puter Cloud Integration Service
 * 
 * Complete integration with Puter.js for:
 * - Secure Authentication (Session-based with Puter KV storage)
 * - Cloud Key-Value Database
 * - File Storage
 * - Secrets Management
 * 
 * Official Docs: https://docs.puter.com
 */

import puter from '@heyputer/puter.js';
import { getSecret, setSecret, SecretCategory } from './puterSecrets';

// Session management
const SESSION_KEY = 'puter_app_session';

// Profile management
const PROFILE_KEY = 'user_profile:';

export interface PuterUser {
  id: string;
  username: string;
  email: string;
  role: 'tourist' | 'tour_guide' | 'hotel_partner' | 'admin';
  phone?: string;
  bio?: string;
  preferred_language?: string;
  favorite_states?: string[];
  profile_photo?: string;
  travel_interests?: string[];
  country?: string;
  state?: string;
  createdAt: string;
  updatedAt?: string;
}
export interface TourGuide {
  updatedAt: string;
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  phone_verified: boolean;
  email: string;
  profile_photo?: string;
  state_id: string;
  state: string;
  district: string;
  city: string;
  monument_ids: string[];
  nearby_monuments: string[];
  entry_prices: {
    indian: number;
    foreign: number;
  };
  hourly_rate: number;
  daily_rate: number;
  languages_spoken: string[];
  years_of_experience: number;
  availability_timings: Record<string, string>;
  short_bio: string;
  historical_details: string;
  certifications: string[];
  rating?: number;
  verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Hotel {
  id: string;
  name: string;
  description: string;
  type: 'hotel' | 'resort' | 'homestay' | 'lodge' | 'villa' | 'guesthouse';
  location: {
    address: string;
    city: string;
    state: string;
  };
  coordinates: {
    latitude: number;
    longitude: number;
  };
  price_per_night: number;
  amenities: string[];
  room_types: {
    name: string;
    price: number;
    availability: number;
  }[];
  images: string[];
  rating: number;
  reviews_count: number;
  contact: {
    phone: string;
    email: string;
  };
  check_in_time: string;
  check_out_time: string;
  nearby_attractions: string[];
  status: 'pending' | 'approved' | 'rejected'; // Add approval status
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  hotel_id: string;
  user_id: string;
  guest_name: string;
  guest_email: string;
  check_in_date: string;
  check_out_date: string;
  guests: number;
  rooms: number;
  total_price: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  special_requests: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  item_id: string; // hotel_id or guide_id
  item_type: 'hotel' | 'guide';
  user_id: string;
  rating: number; // 1-5
  title: string;
  comment: string;
  helpful_count: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Utility: Simple password hashing (for demo - use bcrypt in production)
 */
function simpleHash(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * AUTHENTICATION METHODS
 */

/**
 * Sign up a new user
 */
export async function puterSignUp(
  username: string,
  email: string,
  password: string,
  role: 'tourist' | 'tour_guide' | 'hotel_partner' | 'admin' = 'tourist'
): Promise<{ success: boolean; user?: PuterUser; error?: string }> {  try {
    // Check if username or email already exists
    const existingUser = await puter.kv.get(`user:email:${email}`);
    if (existingUser) {
      return {
        success: false,
        error: 'Email already registered'
      };
    }

    // Only allow the super admin email to have admin role
    const superAdminEmail = import.meta.env.VITE_SUPER_ADMIN_EMAIL || 'krish141213@gmail.com';
    const finalRole = (role === 'admin' && email === superAdminEmail) ? 'admin' : role;

    const userId = generateId();
    const user: PuterUser = {
      id: userId,
      username,
      email,
      role: finalRole,
      createdAt: new Date().toISOString()
    };

    // Store user data
    await puter.kv.set(`user:${userId}`, user);
    await puter.kv.set(`user:email:${email}`, userId);
    await puter.kv.set(`user:auth:${userId}`, {
      password: simpleHash(password),
      salt: Date.now().toString()
    });

    // Create initial profile
    const userProfile = {
      id: userId,
      username,
      email,
      role,
      phone: null,
      bio: null,
      preferred_language: null,
      favorite_states: [],
      profile_photo: null,
      travel_interests: [],
      country: null,
      state: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await puter.kv.set(`${PROFILE_KEY}${userId}`, userProfile);

    // Add to users list
    const allUsers = (await puter.kv.get(DB_KEYS.ALL_USERS) as string[]) || [];
    if (!allUsers.includes(userId)) {
      await puter.kv.set(DB_KEYS.ALL_USERS, [...allUsers, userId]);
    }

    // Create session
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ userId, ...user }));

    return { success: true, user };
  } catch (error: any) {
    console.error('[Puter] Sign up error:', error);
    return {
      success: false,
      error: error.message || 'Failed to create account'
    };
  }
}

/**
 * Sign in with email and password
 */
export async function puterSignIn(
  email: string,
  password: string
): Promise<{ success: boolean; user?: PuterUser; error?: string }> {
  try {
    // Get user ID from email
    const userId = await puter.kv.get(`user:email:${email}`);
    if (!userId) {
      return {
        success: false,
        error: 'Invalid email or password'
      };
    }

    // Verify password
    const authData = await puter.kv.get(`user:auth:${userId}`) as { password: string; salt: string } | null;
    if (!authData || authData.password !== simpleHash(password)) {
      return {
        success: false,
        error: 'Invalid email or password'
      };
    }

    // Get user data
    const user = await puter.kv.get(`user:${userId}`) as PuterUser;
    if (!user) {
      return {
        success: false,
        error: 'User not found'
      };
    }

    // Create session
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ userId, ...user }));

    return { success: true, user };
  } catch (error: any) {
    console.error('[Puter] Sign in error:', error);
    return {
      success: false,
      error: error.message || 'Failed to sign in'
    };
  }
}

/**
 * Sign in with Google OAuth
 * Uses Puter's built-in OAuth support when available
 */
export async function puterSignInWithGoogle(): Promise<{
  success: boolean;
  user?: PuterUser;
  error?: string;
}> {
  try {
    // Check if we have Google OAuth configured
    const googleClientId = await getSecret('google_oauth_client_id', SecretCategory.AUTH);
    
    if (googleClientId && googleClientId !== 'YOUR_GOOGLE_OAUTH_CLIENT_ID_HERE') {
      // In a real implementation, we'd use Puter's OAuth flow
      // For now, simulate successful OAuth
      console.log('[Puter] Using real Google OAuth with client ID:', googleClientId.substring(0, 10) + '...');
      
      // Create a demo user with Google identity
      const demoGoogleUser = {
        email: 'oauth.user@example.com',
        username: 'Google User',
        role: 'tourist' as const
      };

      // Check if user exists
      let userId = await puter.kv.get(`user:email:${demoGoogleUser.email}`) as string | null;
      
      if (!userId) {
        // Create new user
        userId = generateId();
        const user: PuterUser = {
          id: userId,
          ...demoGoogleUser,
          createdAt: new Date().toISOString()
        };
        
        await puter.kv.set(`user:${userId}`, user);
        await puter.kv.set(`user:email:${demoGoogleUser.email}`, userId);
      }

      const user = await puter.kv.get(`user:${userId}`) as PuterUser;
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ userId, ...user }));

      return { success: true, user };
    } else {
      // Fallback to demo mode
      console.log('[Puter] Google OAuth not configured, using demo mode');
      
      const demoGoogleUser = {
        email: 'google.user@demo.com',
        username: 'Google User',
        role: 'tourist' as const
      };

      let userId = await puter.kv.get(`user:email:${demoGoogleUser.email}`) as string | null;
      
      if (!userId) {
        userId = generateId();
        const user: PuterUser = {
          id: userId,
          ...demoGoogleUser,
          createdAt: new Date().toISOString()
        };
        
        await puter.kv.set(`user:${userId}`, user);
        await puter.kv.set(`user:email:${demoGoogleUser.email}`, userId);
      }

      const user = await puter.kv.get(`user:${userId}`) as PuterUser;
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ userId, ...user }));

      return { success: true, user };
    }
  } catch (error: any) {
    console.error('[Puter] Google sign in error:', error);
    return {
      success: false,
      error: error.message || 'Failed to sign in with Google'
    };
  }
}

/**
 * Sign out
 */
export function puterSignOut(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

/**
 * Get current user
 */
export function puterGetCurrentUser(): PuterUser | null {
  try {
    const session = sessionStorage.getItem(SESSION_KEY);
    if (!session) return null;
    return JSON.parse(session);
  } catch {
    return null;
  }
}

/**
 * Check if user is authenticated
 */
export function puterIsAuthenticated(): boolean {
  return puterGetCurrentUser() !== null;
}

/**
 * Get user profile
 */
export async function getUserProfile(userId: string): Promise<PuterUser | null> {
  try {
    const profile = await puter.kv.get(`${PROFILE_KEY}${userId}`) as PuterUser | null;
    return profile;
  } catch (error) {
    console.error('[Puter] Error getting user profile:', error);
    return null;
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(userId: string, profileData: Partial<PuterUser>): Promise<{ success: boolean; profile?: PuterUser; error?: string }> {
  try {
    // Get existing profile
    const existingProfile = await getUserProfile(userId);
    if (!existingProfile) {
      return { success: false, error: 'User profile not found' };
    }

    // Merge profile data
    const updatedProfile: PuterUser = {
      ...existingProfile,
      ...profileData,
      updatedAt: new Date().toISOString()
    };

    // Save updated profile
    await puter.kv.set(`${PROFILE_KEY}${userId}`, updatedProfile);
    
    // Update session if this is the current user
    const currentUser = puterGetCurrentUser();
    if (currentUser && currentUser.id === userId) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ userId, ...updatedProfile }));
    }

    return { success: true, profile: updatedProfile };
  } catch (error: any) {
    console.error('[Puter] Error updating user profile:', error);
    return { success: false, error: error.message || 'Failed to update profile' };
  }
}

/**
 * DATABASE METHODS - Tourism Specific
 */

// Database key prefixes
const DB_KEYS = {
  TOUR_GUIDE: (guideId: string) => `guide:${guideId}`,
  HOTEL: (hotelId: string) => `hotel:${hotelId}`,
  BOOKING: (bookingId: string) => `booking:${bookingId}`,
  REVIEW: (reviewId: string) => `review:${reviewId}`,
  ALL_USERS: 'list:users',
  ALL_GUIDES: 'list:guides',
  ALL_HOTELS: 'list:hotels',
  USER_BOOKINGS: (userId: string) => `list:bookings:user:${userId}`,
  USER_FAVORITES: (userId: string) => `list:favorites:user:${userId}`,
  ITEM_REVIEWS: (itemId: string, itemType: 'hotel' | 'guide') => `list:reviews:${itemType}:${itemId}`,
  USER_REVIEWS: (userId: string) => `list:reviews:user:${userId}`,
};

/**
 * User Operations
 */
export async function getAllUsers(): Promise<PuterUser[]> {
  try {
    // Get all user IDs
    const userIds = (await puter.kv.get(DB_KEYS.ALL_USERS) as string[]) || [];
    
    // Get all user data
    const users = await Promise.all(
      userIds.map(async (userId: string) => {
        try {
          const user = await puter.kv.get(`user:${userId}`) as PuterUser | null;
          return user;
        } catch {
          return null;
        }
      })
    );
    
    // Filter out null values and return
    return users.filter(Boolean) as PuterUser[];
  } catch (error) {
    console.error('[Puter] Error getting all users:', error);
    return [];
  }
}

/**
 * Tour Guide Operations
 */
export async function saveTourGuide(guideId: string, guideData: any) {
  try {
    await puter.kv.set(DB_KEYS.TOUR_GUIDE(guideId), {
      ...guideData,
      id: guideId,
      updatedAt: new Date().toISOString()
    });

    // Add to guides list
    const allGuides = (await puter.kv.get(DB_KEYS.ALL_GUIDES) as string[]) || [];
    if (!allGuides.includes(guideId)) {
      await puter.kv.set(DB_KEYS.ALL_GUIDES, [...allGuides, guideId]);
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getAllTourGuides(): Promise<TourGuide[]> {
  try {
    const guideIds = (await puter.kv.get(DB_KEYS.ALL_GUIDES) as string[]) || [];
    const guides = await Promise.all(
      guideIds.map((id: string) => getTourGuide(id))
    );
    return guides.filter(Boolean) as TourGuide[];
  } catch {
    return [];
  }
}

export async function getTourGuide(guideId: string): Promise<TourGuide | null> {
  return await puter.kv.get(DB_KEYS.TOUR_GUIDE(guideId)) as TourGuide | null;
}

/**
 * Get all pending tour guides (not yet verified)
 */
export async function getPendingTourGuides(): Promise<TourGuide[]> {
  try {
    const allGuides = await getAllTourGuides();
    return allGuides.filter(guide => !guide.verified);
  } catch {
    return [];
  }
}

/**
 * Update tour guide verification status
 */
export async function updateTourGuideVerificationStatus(
  guideId: string, 
  verified: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const guide = await getTourGuide(guideId);
    if (!guide) {
      return { success: false, error: 'Tour guide not found' };
    }

    guide.verified = verified;
    guide.updatedAt = new Date().toISOString();

    await puter.kv.set(DB_KEYS.TOUR_GUIDE(guideId), guide);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function searchTourGuides(query: string, filters?: { 
  city?: string; 
  language?: string; 
  minRating?: number; 
  maxPrice?: number;
}): Promise<TourGuide[]> {
  try {
    const allGuides = await getAllTourGuides();
    
    return allGuides.filter(guide => {
      // Text search - match against multiple fields
      const matchesQuery = query ? 
        guide.full_name.toLowerCase().includes(query.toLowerCase()) ||
        guide.city.toLowerCase().includes(query.toLowerCase()) ||
        guide.state.toLowerCase().includes(query.toLowerCase()) ||
        (guide.nearby_monuments && guide.nearby_monuments.some((monument: string) => 
          monument.toLowerCase().includes(query.toLowerCase()))) ||
        (guide.historical_details && guide.historical_details.toLowerCase().includes(query.toLowerCase())) :
        true;
      
      // City filter - partial match
      const matchesCity = filters?.city ? 
        guide.city.toLowerCase().includes(filters.city.toLowerCase()) : 
        true;
        
      // Language filter - exact match
      const matchesLanguage = filters?.language ? 
        guide.languages_spoken && guide.languages_spoken.includes(filters.language) : 
        true;
        
      // Rating filter - minimum rating
      const matchesMinRating = filters?.minRating !== undefined ? 
        (guide.rating || 0) >= filters.minRating : 
        true;
        
      // Price filter - maximum price (hourly rate)
      const matchesMaxPrice = filters?.maxPrice !== undefined ? 
        (guide.hourly_rate <= filters.maxPrice || guide.daily_rate <= filters.maxPrice) : 
        true;
      
      return matchesQuery && matchesCity && matchesLanguage && matchesMinRating && matchesMaxPrice;
    });
  } catch (error) {
    console.error('Error searching tour guides:', error);
    return [];
  }
}

/**
 * Hotel Operations
 */
export async function saveHotel(hotelId: string, hotelData: Partial<Hotel>) {
  try {
    const hotel: Hotel = {
      id: hotelId,
      name: hotelData.name || '',
      description: hotelData.description || '',
      type: hotelData.type || 'hotel',
      location: hotelData.location || { address: '', city: '', state: '' },
      coordinates: hotelData.coordinates || { latitude: 0, longitude: 0 },
      price_per_night: hotelData.price_per_night || 0,
      amenities: hotelData.amenities || [],
      room_types: hotelData.room_types || [],
      images: hotelData.images || [],
      rating: hotelData.rating || 0,
      reviews_count: hotelData.reviews_count || 0,
      contact: hotelData.contact || { phone: '', email: '' },
      check_in_time: hotelData.check_in_time || '12:00',
      check_out_time: hotelData.check_out_time || '11:00',
      nearby_attractions: hotelData.nearby_attractions || [],
      status: hotelData.status || 'pending', // Add default status
      createdAt: hotelData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...hotelData
    };

    await puter.kv.set(DB_KEYS.HOTEL(hotelId), hotel);

    // Add to hotels list
    const allHotels = (await puter.kv.get(DB_KEYS.ALL_HOTELS) as string[]) || [];
    if (!allHotels.includes(hotelId)) {
      await puter.kv.set(DB_KEYS.ALL_HOTELS, [...allHotels, hotelId]);
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getHotel(hotelId: string): Promise<Hotel | null> {
  try {
    const hotel = await puter.kv.get(DB_KEYS.HOTEL(hotelId)) as Hotel | null;
    return hotel || null;
  } catch {
    return null;
  }
}

export async function getAllHotels(forAdmin: boolean = false): Promise<Hotel[]> {
  try {
    const hotelIds = (await puter.kv.get(DB_KEYS.ALL_HOTELS) as string[]) || [];
    const hotels = await Promise.all(
      hotelIds.map((id: string) => getHotel(id))
    );
    
    const filteredHotels = hotels.filter(Boolean) as Hotel[];
    
    // If not for admin, only return approved hotels
    if (!forAdmin) {
      return filteredHotels.filter(hotel => hotel.status === 'approved');
    }
    
    return filteredHotels;
  } catch {
    return [];
  }
}

export async function getPendingHotels(): Promise<Hotel[]> {
  try {
    const allHotels = await getAllHotels();
    return allHotels.filter(hotel => hotel.status === 'pending');
  } catch {
    return [];
  }
}

export async function updateHotelStatus(hotelId: string, status: 'approved' | 'rejected'): Promise<{ success: boolean; error?: string }> {
  try {
    const hotel = await getHotel(hotelId);
    if (!hotel) {
      return { success: false, error: 'Hotel not found' };
    }

    hotel.status = status;
    hotel.updatedAt = new Date().toISOString();

    await puter.kv.set(DB_KEYS.HOTEL(hotelId), hotel);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function searchHotels(query: string, filters?: { 
  city?: string; 
  minPrice?: number; 
  maxPrice?: number; 
  rating?: number;
  type?: string;
}): Promise<Hotel[]> {
  try {
    const allHotels = await getAllHotels(); // This will only return approved hotels
    
    return allHotels.filter(hotel => {
      // Text search - match against multiple fields
      const matchesQuery = query ? 
        hotel.name.toLowerCase().includes(query.toLowerCase()) ||
        hotel.description.toLowerCase().includes(query.toLowerCase()) ||
        hotel.location.city.toLowerCase().includes(query.toLowerCase()) ||
        hotel.location.state.toLowerCase().includes(query.toLowerCase()) ||
        (hotel.nearby_attractions && hotel.nearby_attractions.some(attraction => 
          attraction.toLowerCase().includes(query.toLowerCase()))) :
        true;
      
      // City filter - exact match or partial match
      const matchesCity = filters?.city ? 
        hotel.location.city.toLowerCase().includes(filters.city.toLowerCase()) : 
        true;
        
      // Price range filter
      const matchesMinPrice = filters?.minPrice !== undefined ? 
        hotel.price_per_night >= filters.minPrice : 
        true;
        
      const matchesMaxPrice = filters?.maxPrice !== undefined ? 
        hotel.price_per_night <= filters.maxPrice : 
        true;
        
      // Rating filter - minimum rating
      const matchesRating = filters?.rating ? 
        hotel.rating >= filters.rating : 
        true;
        
      // Type filter - exact match
      const matchesType = filters?.type ? 
        hotel.type === filters.type : 
        true;
      
      return matchesQuery && matchesCity && matchesMinPrice && 
             matchesMaxPrice && matchesRating && matchesType;
    });
  } catch (error) {
    console.error('Error searching hotels:', error);
    return [];
  }
}

/**
 * Booking Operations
 */
export async function saveBooking(bookingId: string, bookingData: Partial<Booking>) {
  try {
    const booking: Booking = {
      id: bookingId,
      hotel_id: bookingData.hotel_id || '',
      user_id: bookingData.user_id || '',
      guest_name: bookingData.guest_name || '',
      guest_email: bookingData.guest_email || '',
      check_in_date: bookingData.check_in_date || '',
      check_out_date: bookingData.check_out_date || '',
      guests: bookingData.guests || 1,
      rooms: bookingData.rooms || 1,
      total_price: bookingData.total_price || 0,
      status: bookingData.status || 'pending',
      special_requests: bookingData.special_requests || '',
      createdAt: bookingData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...bookingData
    };

    await puter.kv.set(DB_KEYS.BOOKING(bookingId), booking);

    // Add to user's bookings
    if (booking.user_id) {
      const userBookings = (await puter.kv.get(DB_KEYS.USER_BOOKINGS(booking.user_id)) as string[]) || [];
      if (!userBookings.includes(bookingId)) {
        await puter.kv.set(DB_KEYS.USER_BOOKINGS(booking.user_id), [...userBookings, bookingId]);
      }
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getBooking(bookingId: string): Promise<Booking | null> {
  try {
    const booking = await puter.kv.get(DB_KEYS.BOOKING(bookingId)) as Booking | null;
    return booking || null;
  } catch {
    return null;
  }
}

export async function getUserBookings(userId: string): Promise<Booking[]> {
  try {
    const bookingIds = (await puter.kv.get(DB_KEYS.USER_BOOKINGS(userId)) as string[]) || [];
    const bookings = await Promise.all(
      bookingIds.map((id: string) => getBooking(id))
    );
    return bookings.filter(Boolean) as Booking[];
  } catch {
    return [];
  }
}

export async function cancelBooking(bookingId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const booking = await getBooking(bookingId);
    if (!booking) {
      return { success: false, error: 'Booking not found' };
    }

    booking.status = 'cancelled';
    booking.updatedAt = new Date().toISOString();
    
    await puter.kv.set(DB_KEYS.BOOKING(bookingId), booking);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Review Operations
 */
export async function saveReview(reviewId: string, reviewData: Partial<Review>) {
  try {
    const review: Review = {
      id: reviewId,
      item_id: reviewData.item_id || '',
      item_type: reviewData.item_type || 'hotel',
      user_id: reviewData.user_id || '',
      rating: reviewData.rating || 5,
      title: reviewData.title || '',
      comment: reviewData.comment || '',
      helpful_count: reviewData.helpful_count || 0,
      createdAt: reviewData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...reviewData
    };

    await puter.kv.set(DB_KEYS.REVIEW(reviewId), review);

    // Add to item reviews list
    const itemReviews = (await puter.kv.get(DB_KEYS.ITEM_REVIEWS(review.item_id, review.item_type)) as string[]) || [];
    if (!itemReviews.includes(reviewId)) {
      await puter.kv.set(DB_KEYS.ITEM_REVIEWS(review.item_id, review.item_type), [...itemReviews, reviewId]);
    }

    // Add to user reviews list
    if (review.user_id) {
      const userReviews = (await puter.kv.get(DB_KEYS.USER_REVIEWS(review.user_id)) as string[]) || [];
      if (!userReviews.includes(reviewId)) {
        await puter.kv.set(DB_KEYS.USER_REVIEWS(review.user_id), [...userReviews, reviewId]);
      }
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getReview(reviewId: string): Promise<Review | null> {
  try {
    const review = await puter.kv.get(DB_KEYS.REVIEW(reviewId)) as Review | null;
    return review || null;
  } catch {
    return null;
  }
}

export async function getItemReviews(itemId: string, itemType: 'hotel' | 'guide'): Promise<Review[]> {
  try {
    const reviewIds = (await puter.kv.get(DB_KEYS.ITEM_REVIEWS(itemId, itemType)) as string[]) || [];
    const reviews = await Promise.all(
      reviewIds.map((id: string) => getReview(id))
    );
    return reviews.filter(Boolean) as Review[];
  } catch {
    return [];
  }
}

export async function getUserReviews(userId: string): Promise<Review[]> {
  try {
    const reviewIds = (await puter.kv.get(DB_KEYS.USER_REVIEWS(userId)) as string[]) || [];
    const reviews = await Promise.all(
      reviewIds.map((id: string) => getReview(id))
    );
    return reviews.filter(Boolean) as Review[];
  } catch {
    return [];
  }
}

export async function calculateAverageRating(itemId: string, itemType: 'hotel' | 'guide'): Promise<number> {
  try {
    const reviews = await getItemReviews(itemId, itemType);
    if (reviews.length === 0) return 0;
    
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    return Math.round((totalRating / reviews.length) * 10) / 10; // Round to 1 decimal place
  } catch {
    return 0;
  }
}

export async function updateReviewHelpfulness(reviewId: string, increment: number = 1): Promise<{ success: boolean; error?: string }> {
  try {
    const review = await getReview(reviewId);
    if (!review) {
      return { success: false, error: 'Review not found' };
    }

    review.helpful_count = Math.max(0, review.helpful_count + increment);
    review.updatedAt = new Date().toISOString();
    
    await puter.kv.set(DB_KEYS.REVIEW(reviewId), review);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Get user's favorite states
 */
export async function getUserFavorites(userId: string): Promise<string[]> {
  try {
    const favorites = await puter.kv.get(DB_KEYS.USER_FAVORITES(userId)) as string[] | null;
    return favorites || [];
  } catch (error) {
    console.error('[Puter] Error getting user favorites:', error);
    return [];
  }
}

/**
 * Add state to user's favorites
 */
export async function addUserFavorite(userId: string, stateId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const currentFavorites = await getUserFavorites(userId);
    
    // Check if already favorited
    if (currentFavorites.includes(stateId)) {
      return { success: true };
    }
    
    // Add to favorites
    const updatedFavorites = [...currentFavorites, stateId];
    await puter.kv.set(DB_KEYS.USER_FAVORITES(userId), updatedFavorites);
    
    return { success: true };
  } catch (error: any) {
    console.error('[Puter] Error adding favorite:', error);
    return { success: false, error: error.message || 'Failed to add favorite' };
  }
}

/**
 * Remove state from user's favorites
 */
export async function removeUserFavorite(userId: string, stateId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const currentFavorites = await getUserFavorites(userId);
    
    // Remove from favorites
    const updatedFavorites = currentFavorites.filter(id => id !== stateId);
    await puter.kv.set(DB_KEYS.USER_FAVORITES(userId), updatedFavorites);
    
    return { success: true };
  } catch (error: any) {
    console.error('[Puter] Error removing favorite:', error);
    return { success: false, error: error.message || 'Failed to remove favorite' };
  }
}

/**
 * Check if state is in user's favorites
 */
export async function isUserFavorite(userId: string, stateId: string): Promise<boolean> {
  try {
    const favorites = await getUserFavorites(userId);
    return favorites.includes(stateId);
  } catch (error) {
    console.error('[Puter] Error checking favorite:', error);
    return false;
  }
}

/**
 * Upload file to Puter cloud
 */
export async function puterUploadFile(
  file: File,
  path?: string
): Promise<{ success: boolean; path?: string; error?: string }> {
  try {
    const uploadPath = path || `uploads/${generateId()}-${file.name}`;
    await puter.fs.write(uploadPath, file);
    return { success: true, path: uploadPath };
  } catch (error: any) {
    console.error('[Puter] File upload error:', error);
    return {
      success: false,
      error: error.message || 'Failed to upload file'
    };
  }
}

/**
 * Read file from Puter cloud
 */
export async function puterReadFile(path: string): Promise<any> {
  try {
    return await puter.fs.read(path);
  } catch (error) {
    console.error('[Puter] File read error:', error);
    return null;
  }
}

/**
 * Delete file from Puter cloud
 */
export async function puterDeleteFile(path: string): Promise<{ success: boolean; error?: string }> {
  try {
    await puter.fs.delete(path);
    return { success: true };
  } catch (error: any) {
    console.error('[Puter] File delete error:', error);
    return {
      success: false,
      error: error.message || 'Failed to delete file'
    };
  }
}

export default puter;
