import { Hotel, generateId, saveHotel } from '@/lib/puter';

// Sample hotel data
const sampleHotels: Partial<Hotel>[] = [
  {
    name: "Taj Mahal Palace",
    description: "Experience luxury and heritage at this iconic sea-facing hotel in Mumbai. Overlooking the Arabian Sea and the Gateway of India, this hotel offers world-class amenities and impeccable service.",
    type: "hotel",
    location: {
      address: "Apollo Bunder, Mumbai",
      city: "Mumbai",
      state: "Maharashtra"
    },
    coordinates: {
      latitude: 18.9220,
      longitude: 72.8333
    },
    price_per_night: 25000,
    amenities: ["wifi", "swimming_pool", "spa", "fitness_center", "restaurant", "room_service", "business_center", "concierge"],
    room_types: [
      { name: "Deluxe Room", price: 25000, availability: 10 },
      { name: "Executive Suite", price: 35000, availability: 5 },
      { name: "Presidential Suite", price: 75000, availability: 2 }
    ],
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800",
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800",
      "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800"
    ],
    rating: 4.8,
    reviews_count: 1247,
    contact: {
      phone: "+91 22 6601 1825",
      email: "reservations@tajmahalpalace.com"
    },
    check_in_time: "14:00",
    check_out_time: "12:00",
    nearby_attractions: ["Gateway of India", "Marine Drive", "Chhatrapati Shivaji Terminus"],
    status: "approved"
  },
  {
    name: "Oberoi Amarvilas",
    description: "A magnificent five-star hotel offering unparalleled views of the Taj Mahal. Experience regal luxury with Mughal-style architecture and world-class amenities.",
    type: "hotel",
    location: {
      address: "Taj East Gate Road, Agra",
      city: "Agra",
      state: "Uttar Pradesh"
    },
    coordinates: {
      latitude: 27.1636,
      longitude: 78.0432
    },
    price_per_night: 32000,
    amenities: ["wifi", "swimming_pool", "spa", "fitness_center", "restaurant", "room_service", "business_center", "concierge", "butler_service"],
    room_types: [
      { name: "Heritage Room", price: 32000, availability: 8 },
      { name: "Taj View Room", price: 42000, availability: 6 },
      { name: "Royal Suite", price: 85000, availability: 3 }
    ],
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800",
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800",
      "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800"
    ],
    rating: 4.9,
    reviews_count: 982,
    contact: {
      phone: "+91 562 223 1111",
      email: "reservations@oberoiamarvilas.com"
    },
    check_in_time: "14:00",
    check_out_time: "12:00",
    nearby_attractions: ["Taj Mahal", "Agra Fort", "Itimad-ud-Daulah's Tomb"],
    status: "approved"
  },
  {
    name: "The Lalit New Delhi",
    description: "Luxury hotel located in the heart of Delhi, offering easy access to major historical monuments including the Red Fort and India Gate.",
    type: "hotel",
    location: {
      address: "Barakhamba Avenue, Connaught Place, New Delhi",
      city: "New Delhi",
      state: "Delhi"
    },
    coordinates: {
      latitude: 28.6315,
      longitude: 77.2206
    },
    price_per_night: 18000,
    amenities: ["wifi", "swimming_pool", "spa", "fitness_center", "restaurant", "room_service", "business_center"],
    room_types: [
      { name: "Deluxe Room", price: 18000, availability: 15 },
      { name: "Executive Suite", price: 28000, availability: 8 },
      { name: "Presidential Suite", price: 55000, availability: 3 }
    ],
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800",
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800"
    ],
    rating: 4.7,
    reviews_count: 756,
    contact: {
      phone: "+91 11 2334 1111",
      email: "reservations@thelalitdelhi.com"
    },
    check_in_time: "14:00",
    check_out_time: "12:00",
    nearby_attractions: ["Red Fort", "India Gate", "Qutub Minar"],
    status: "approved"
  },
  {
    name: "Radisson Blu Plaza Hotel",
    description: "Modern luxury hotel near Qutub Minar, offering comfortable accommodations and excellent amenities for tourists visiting the UNESCO World Heritage site.",
    type: "hotel",
    location: {
      address: "Plot No. 14, Nelson Mandela Road, Vasant Kunj, New Delhi",
      city: "New Delhi",
      state: "Delhi"
    },
    coordinates: {
      latitude: 28.5333,
      longitude: 77.1500
    },
    price_per_night: 12000,
    amenities: ["wifi", "swimming_pool", "fitness_center", "restaurant", "room_service"],
    room_types: [
      { name: "Premium Room", price: 12000, availability: 20 },
      { name: "Club Room", price: 16000, availability: 10 },
      { name: "Suite", price: 28000, availability: 5 }
    ],
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800"
    ],
    rating: 4.5,
    reviews_count: 623,
    contact: {
      phone: "+91 11 4732 1000",
      email: "info@radissonbluplazadelhi.com"
    },
    check_in_time: "14:00",
    check_out_time: "12:00",
    nearby_attractions: ["Qutub Minar", "Mehrauli Archaeological Park", "Safdarjung Tomb"],
    status: "approved"
  },
  {
    name: "Rajmahal Palace",
    description: "Heritage hotel located in Jaipur, offering royal hospitality and easy access to the iconic Hawa Mahal and City Palace.",
    type: "hotel",
    location: {
      address: "Bhawani Singh Road, Jaipur",
      city: "Jaipur",
      state: "Rajasthan"
    },
    coordinates: {
      latitude: 26.8764,
      longitude: 75.8436
    },
    price_per_night: 22000,
    amenities: ["wifi", "swimming_pool", "spa", "fitness_center", "restaurant", "room_service"],
    room_types: [
      { name: "Heritage Room", price: 22000, availability: 12 },
      { name: "Palace Suite", price: 38000, availability: 6 },
      { name: "Royal Suite", price: 55000, availability: 3 }
    ],
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800"
    ],
    rating: 4.6,
    reviews_count: 542,
    contact: {
      phone: "+91 141 237 3456",
      email: "reservations@rajmahaljaipur.com"
    },
    check_in_time: "14:00",
    check_out_time: "12:00",
    nearby_attractions: ["Hawa Mahal", "City Palace", "Jantar Mantar"],
    status: "approved"
  },
  {
    name: "Charminar Plaza Hotel",
    description: "Conveniently located hotel in Hyderabad with easy access to the iconic Charminar monument and other historical sites.",
    type: "hotel",
    location: {
      address: "Near Charminar, Hyderabad",
      city: "Hyderabad",
      state: "Telangana"
    },
    coordinates: {
      latitude: 17.3616,
      longitude: 78.4747
    },
    price_per_night: 15000,
    amenities: ["wifi", "restaurant", "room_service", "free_parking"],
    room_types: [
      { name: "Deluxe Room", price: 15000, availability: 18 },
      { name: "Executive Room", price: 22000, availability: 10 },
      { name: "Suite", price: 35000, availability: 5 }
    ],
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"
    ],
    rating: 4.4,
    reviews_count: 421,
    contact: {
      phone: "+91 40 2456 7890",
      email: "info@charminarplaza.com"
    },
    check_in_time: "13:00",
    check_out_time: "12:00",
    nearby_attractions: ["Charminar", "Mecca Masjid", "Chowmahalla Palace"],
    status: "approved"
  },
  {
    name: "Gateway Grand Hotel",
    description: "Luxury hotel with stunning views of the Gateway of India and Arabian Sea, offering premium accommodations in the heart of Mumbai.",
    type: "hotel",
    location: {
      address: "Near Gateway of India, Mumbai",
      city: "Mumbai",
      state: "Maharashtra"
    },
    coordinates: {
      latitude: 18.9217,
      longitude: 72.8340
    },
    price_per_night: 20000,
    amenities: ["wifi", "swimming_pool", "spa", "fitness_center", "restaurant", "room_service"],
    room_types: [
      { name: "Sea View Room", price: 20000, availability: 15 },
      { name: "Harbor Suite", price: 32000, availability: 8 },
      { name: "Presidential Suite", price: 60000, availability: 3 }
    ],
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800"
    ],
    rating: 4.7,
    reviews_count: 876,
    contact: {
      phone: "+91 22 2204 5566",
      email: "reservations@gatewaygrandmumbai.com"
    },
    check_in_time: "14:00",
    check_out_time: "12:00",
    nearby_attractions: ["Gateway of India", "Marine Drive", "Elephanta Caves"],
    status: "approved"
  },
  {
    name: "Kerala Houseboat Retreat",
    description: "Experience the tranquil backwaters of Kerala aboard our luxury houseboats. Traditional Kettuvallam boats beautifully restored with modern amenities for a comfortable stay.",
    type: "homestay",
    location: {
      address: "Backwater Lane, Alleppey",
      city: "Alleppey",
      state: "Kerala"
    },
    coordinates: {
      latitude: 9.4988,
      longitude: 76.3388
    },
    price_per_night: 8000,
    amenities: ["wifi", "kitchen", "fishing_equipment", "traditional_cuisine", "guided_tours"],
    room_types: [
      { name: "Standard Houseboat", price: 8000, availability: 15 },
      { name: "Deluxe Houseboat", price: 12000, availability: 8 },
      { name: "Luxury Houseboat", price: 20000, availability: 4 }
    ],
    images: [
      "https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?w=800",
      "https://images.unsplash.com/photo-1599695784006-1dc9a86c0d3f?w=800",
      "https://images.unsplash.com/photo-1565599419736-7a1c8c4f2ac3?w=800",
      "https://images.unsplash.com/photo-1599499462271-8bc72a0d1a6f?w=800"
    ],
    rating: 4.7,
    reviews_count: 654,
    contact: {
      phone: "+91 477 222 3333",
      email: "info@keralahouseboats.com"
    },
    check_in_time: "10:00",
    check_out_time: "16:00",
    nearby_attractions: ["Alleppey Beach", "Krishnapuram Palace", "Pathiramanal Island"],
    status: "approved"
  },
  {
    name: "Rajasthan Heritage Resort",
    description: "Immerse yourself in the royal heritage of Rajasthan at this magnificent resort. Traditional architecture meets modern luxury in the heart of the desert.",
    type: "resort",
    location: {
      address: "Desert Road, Jaisalmer",
      city: "Jaisalmer",
      state: "Rajasthan"
    },
    coordinates: {
      latitude: 26.9157,
      longitude: 70.9083
    },
    price_per_night: 15000,
    amenities: ["wifi", "swimming_pool", "spa", "camel_rides", "desert_safaris", "traditional_cuisine", "cultural_shows"],
    room_types: [
      { name: "Heritage Room", price: 15000, availability: 20 },
      { name: "Courtyard Suite", price: 22000, availability: 12 },
      { name: "Royal Haveli", price: 35000, availability: 6 }
    ],
    images: [
      "https://images.unsplash.com/photo-1599380178190-3f3e4f1a1f7d?w=800",
      "https://images.unsplash.com/photo-1587474260584-17fc3a54f51a?w=800",
      "https://images.unsplash.com/photo-1599499462271-8bc72a0d1a6f?w=800",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"
    ],
    rating: 4.6,
    reviews_count: 876,
    contact: {
      phone: "+91 2922 222 444",
      email: "reservations@rajasthanresort.com"
    },
    check_in_time: "14:00",
    check_out_time: "12:00",
    nearby_attractions: ["Jaisalmer Fort", "Patwon Ki Haveli", "Sam Sand Dunes"],
    status: "approved"
  },
  {
    name: "Goa Beach Villa",
    description: "Wake up to the sound of waves at this stunning beachfront villa. Modern amenities combined with traditional Goan architecture for the perfect tropical getaway.",
    type: "villa",
    location: {
      address: "Calangute Beach Road, Goa",
      city: "Goa",
      state: "Goa"
    },
    coordinates: {
      latitude: 15.5462,
      longitude: 73.7585
    },
    price_per_night: 18000,
    amenities: ["wifi", "private_pool", "beach_access", "kitchen", "bbq_grill", "bike_rental"],
    room_types: [
      { name: "Beach Villa", price: 18000, availability: 10 },
      { name: "Ocean View Villa", price: 25000, availability: 6 },
      { name: "Luxury Penthouse", price: 40000, availability: 3 }
    ],
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      "https://images.unsplash.com/photo-1599695784006-1dc9a86c0d3f?w=800",
      "https://images.unsplash.com/photo-1565599419736-7a1c8c4f2ac3?w=800",
      "https://images.unsplash.com/photo-1599499462271-8bc72a0d1a6f?w=800"
    ],
    rating: 4.8,
    reviews_count: 543,
    contact: {
      phone: "+91 832 222 5555",
      email: "stay@goabeachvilla.com"
    },
    check_in_time: "15:00",
    check_out_time: "11:00",
    nearby_attractions: ["Calangute Beach", "Baga Beach", "Dudhsagar Falls"],
    status: "approved"
  },
  {
    name: "Himalayan Mountain Lodge",
    description: "Experience the serenity of the Himalayas at our eco-friendly mountain lodge. Breathtaking views, comfortable accommodations, and adventure activities await you.",
    type: "lodge",
    location: {
      address: "Mountain View Point, Manali",
      city: "Manali",
      state: "Himachal Pradesh"
    },
    coordinates: {
      latitude: 32.2396,
      longitude: 77.1887
    },
    price_per_night: 12000,
    amenities: ["wifi", "bonfire_area", "trekking_guides", "yoga_classes", "library", "organic_restaurant"],
    room_types: [
      { name: "Mountain View Room", price: 12000, availability: 15 },
      { name: "Deluxe Cottage", price: 18000, availability: 8 },
      { name: "Family Suite", price: 25000, availability: 4 }
    ],
    images: [
      "https://images.unsplash.com/photo-1599380178190-3f3e4f1a1f7d?w=800",
      "https://images.unsplash.com/photo-1587474260584-17fc3a54f51a?w=800",
      "https://images.unsplash.com/photo-1599499462271-8bc72a0d1a6f?w=800",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"
    ],
    rating: 4.7,
    reviews_count: 721,
    contact: {
      phone: "+91 1902 222 666",
      email: "info@himalayanlodge.com"
    },
    check_in_time: "13:00",
    check_out_time: "11:00",
    nearby_attractions: ["Rohtang Pass", "Hadimba Temple", "Solang Valley"],
    status: "approved"
  }
];

// Function to populate sample hotels
export async function populateSampleHotels() {
  try {
    console.log('Populating sample hotels...');
    
    for (const hotelData of sampleHotels) {
      const hotelId = generateId();
      const result = await saveHotel(hotelId, hotelData);
      
      if (result.success) {
        console.log(`Successfully created hotel: ${hotelData.name}`);
      } else {
        console.error(`Failed to create hotel: ${hotelData.name}`, result.error);
      }
    }
    
    console.log('Sample hotels populated successfully!');
  } catch (error) {
    console.error('Error populating sample hotels:', error);
  }
}

// Run this function to populate sample data
// populateSampleHotels();