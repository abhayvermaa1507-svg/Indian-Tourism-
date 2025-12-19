import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePuterAuth } from '@/lib/puterAuth';
import { puterUploadFile, generateId, saveHotel, Hotel } from '@/lib/puter';
import { sendRealOTP, verifyRealOTP } from '@/lib/realOTP';
import { emailService } from '@/lib/emailService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, MapPin, Phone, Mail, Camera, Clock, DollarSign, Bed, Wifi, Car, Utensils, Dumbbell, Waves, Shield, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface State {
  id: string;
  name: string;
}

interface Attraction {
  id: string;
  name: string;
  city: string;
  state: string;
  type: string; // monument, heritage_site, beach, hill_station, etc.
}

const hotelTypes = [
  { value: 'hotel', label: 'Hotel' },
  { value: 'resort', label: 'Resort' },
  { value: 'homestay', label: 'Homestay' },
  { value: 'lodge', label: 'Lodge' },
  { value: 'villa', label: 'Villa' },
  { value: 'guesthouse', label: 'Guest House' }
];

const amenityOptions = [
  { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
  { id: 'parking', label: 'Parking', icon: Car },
  { id: 'restaurant', label: 'Restaurant', icon: Utensils },
  { id: 'gym', label: 'Gym', icon: Dumbbell },
  { id: 'pool', label: 'Swimming Pool', icon: Waves },
  { id: 'spa', label: 'Spa', icon: Waves },
  { id: 'room_service', label: 'Room Service', icon: Bed },
  { id: 'air_conditioning', label: 'Air Conditioning', icon: Waves },
  { id: 'tv', label: 'TV', icon: Waves }
];

// Mock data for states
const mockStates: State[] = [
  { id: '1', name: 'Delhi' },
  { id: '2', name: 'Mumbai' },
  { id: '3', name: 'Kolkata' },
  { id: '4', name: 'Chennai' },
  { id: '5', name: 'Bangalore' },
  { id: '6', name: 'Hyderabad' },
  { id: '7', name: 'Jaipur' },
  { id: '8', name: 'Agra' },
  { id: '9', name: 'Goa' },
  { id: '10', name: 'Kerala' },
];

// Mock data for attractions
const mockAttractions: Attraction[] = [
  { id: '1', name: 'Taj Mahal', city: 'Agra', state: 'Uttar Pradesh', type: 'monument' },
  { id: '2', name: 'Red Fort', city: 'Delhi', state: 'Delhi', type: 'monument' },
  { id: '3', name: 'Qutub Minar', city: 'Delhi', state: 'Delhi', type: 'monument' },
  { id: '4', name: 'India Gate', city: 'Delhi', state: 'Delhi', type: 'monument' },
  { id: '5', name: 'Gateway of India', city: 'Mumbai', state: 'Maharashtra', type: 'monument' },
  { id: '6', name: 'Marine Drive', city: 'Mumbai', state: 'Maharashtra', type: 'beach' },
  { id: '7', name: 'Hawa Mahal', city: 'Jaipur', state: 'Rajasthan', type: 'monument' },
  { id: '8', name: 'City Palace', city: 'Jaipur', state: 'Rajasthan', type: 'palace' },
  { id: '9', name: 'Mysore Palace', city: 'Mysore', state: 'Karnataka', type: 'palace' },
  { id: '10', name: 'Charminar', city: 'Hyderabad', state: 'Telangana', type: 'monument' },
];

export default function HotelRegistration() {
  const navigate = useNavigate();
  const { user } = usePuterAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [states] = useState<State[]>(mockStates);

  // Form state
  const [hotelName, setHotelName] = useState('');
  const [hotelType, setHotelType] = useState('hotel');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [description, setDescription] = useState('');
  const [checkInTime, setCheckInTime] = useState('14:00');
  const [checkOutTime, setCheckOutTime] = useState('12:00');
  const [pricePerNight, setPricePerNight] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [roomTypes, setRoomTypes] = useState([{ name: '', price: '', availability: '' }]);
  const [images, setImages] = useState<File[]>([]);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    // Set default values from user data
    setOwnerName(user.username);
    setEmail(user.email);
  }, [user, navigate]);

  const handleAmenityToggle = (amenity: string) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity)
        : [...prev, amenity]
    );
  };

  const handleAddRoomType = () => {
    setRoomTypes([...roomTypes, { name: '', price: '', availability: '' }]);
  };

  const handleRemoveRoomType = (index: number) => {
    if (roomTypes.length > 1) {
      const newRoomTypes = [...roomTypes];
      newRoomTypes.splice(index, 1);
      setRoomTypes(newRoomTypes);
    }
  };

  const handleRoomTypeChange = (index: number, field: string, value: string) => {
    const newRoomTypes = [...roomTypes];
    newRoomTypes[index] = { ...newRoomTypes[index], [field]: value };
    setRoomTypes(newRoomTypes);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedAmenities.length === 0) {
      toast.error('Please select at least one amenity');
      return;
    }

    if (roomTypes.some(rt => !rt.name || !rt.price || !rt.availability)) {
      toast.error('Please fill in all room type details');
      return;
    }

    setIsLoading(true);

    try {
      // Upload images if provided
      let imagePaths: string[] = [];
      if (images.length > 0) {
        const uploadPromises = images.map(file => puterUploadFile(file));
        const results = await Promise.all(uploadPromises);
        imagePaths = results
          .filter(result => result.success && result.path)
          .map(result => result.path as string);
      }

      // Get selected attraction names
      const nearbyAttractions = mockAttractions
        .filter(attraction => selectedAttractions.includes(attraction.id))
        .map(attraction => attraction.name);

      // Create hotel data
      const hotelId = generateId();
      const hotelData: Partial<Hotel> = {
        id: hotelId,
        name: hotelName,
        description: description || '',
        type: hotelType as 'hotel' | 'resort' | 'homestay' | 'lodge' | 'villa' | 'guesthouse',
        location: {
          address: address,
          city: city,
          state: states.find(s => s.id === selectedState)?.name || ''
        },
        coordinates: {
          latitude: parseFloat(latitude) || 0,
          longitude: parseFloat(longitude) || 0
        },
        price_per_night: parseFloat(pricePerNight) || 0,
        amenities: selectedAmenities,
        room_types: roomTypes.map(rt => ({
          name: rt.name,
          price: parseFloat(rt.price) || 0,
          availability: parseInt(rt.availability) || 0
        })),
        images: imagePaths,
        rating: 0,
        reviews_count: 0,
        contact: {
          phone: '', // Not required for Gmail-only auth
          email: email
        },
        check_in_time: checkInTime,
        check_out_time: checkOutTime,
        nearby_attractions: nearbyAttractions, // Add nearby attractions
        status: 'pending', // Keep default status as pending for admin review
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const result = await saveHotel(hotelId, hotelData);

      if (!result.success) {
        throw new Error(result.error || 'Failed to save hotel');
      }

      // Notify admin of new hotel submission
      try {
        await emailService.sendNewHotelNotificationToAdmin(hotelName, ownerName, email);
      } catch (notificationError) {
        console.error('Failed to notify admin:', notificationError);
        // Don't throw error for notification failure, just log it
      }

      // Send confirmation email
      try {
        await emailService.sendHotelRegistrationConfirmation(email, hotelName, ownerName);
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
        // Don't throw error for email failure, just log it
      }

      toast.success('Hotel registration submitted successfully! Our team will review your submission shortly.');
      navigate('/profile');
    } catch (error: any) {
      console.error('Hotel registration error:', error);
      toast.error(error.message || 'Failed to register hotel. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Add these new state variables
  const [selectedAttractions, setSelectedAttractions] = useState<string[]>([]);
  const [searchAttraction, setSearchAttraction] = useState('');
  
  // Add this function to handle attraction selection
  const handleAttractionToggle = (attractionId: string) => {
    setSelectedAttractions(prev => 
      prev.includes(attractionId) 
        ? prev.filter(id => id !== attractionId)
        : [...prev, attractionId]
    );
  };
  
  // Add this function to filter attractions based on search
  const filteredAttractions = mockAttractions.filter(attraction => 
    attraction.name.toLowerCase().includes(searchAttraction.toLowerCase()) ||
    attraction.city.toLowerCase().includes(searchAttraction.toLowerCase()) ||
    attraction.state.toLowerCase().includes(searchAttraction.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-display font-bold mb-2">Hotel Registration</h1>
          <p className="text-muted-foreground">Register your hotel to be featured on Incredible India Tourism</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Hotel Information</CardTitle>
            <CardDescription>Please provide accurate information about your hotel</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Bed className="h-5 w-5" />
                  Basic Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hotelName">Hotel Name *</Label>
                    <Input
                      id="hotelName"
                      value={hotelName}
                      onChange={(e) => setHotelName(e.target.value)}
                      required
                      placeholder="Enter hotel name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="hotelType">Hotel Type *</Label>
                    <Select value={hotelType} onValueChange={setHotelType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select hotel type" />
                      </SelectTrigger>
                      <SelectContent>
                        {hotelTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ownerName">Owner/Manager Name *</Label>
                    <Input
                      id="ownerName"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      required
                      placeholder="Enter owner/manager name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled
                      placeholder="hotel@email.com"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Contact Information
                </h3>
                
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number * (OTP Verification Required)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      disabled={phoneVerified}
                      placeholder="+91 98765 43210"
                      className="flex-1"
                    />
                    {!phoneVerified && !otpSent && (
                      <Button type="button" onClick={handleSendOTP} disabled={isLoading}>
                        <Phone className="h-4 w-4 mr-2" />
                        Send OTP
                      </Button>
                    )}
                    {phoneVerified && (
                      <Badge variant="default" className="px-4">Verified</Badge>
                    )}
                  </div>
                </div>

                {otpSent && !phoneVerified && (
                  <div className="space-y-2">
                    <Label htmlFor="otp">Enter OTP</Label>
                    <div className="flex gap-2">
                      <Input
                        id="otp"
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        maxLength={6}
                        placeholder="Enter 6-digit OTP"
                        className="flex-1"
                      />
                      <Button type="button" onClick={handleVerifyOTP} disabled={isLoading}>
                        Verify
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Location Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Location Details
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="state">State *</Label>
                    <Select value={selectedState} onValueChange={setSelectedState}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {states.map((state) => (
                          <SelectItem key={state.id} value={state.id}>
                            {state.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="district">District *</Label>
                    <Input
                      id="district"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      required
                      placeholder="Enter district"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      placeholder="Enter city"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Full Address *</Label>
                  <Textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    placeholder="Enter complete address"
                    rows={3}
                  />
                </div>

                {/* Map Preview */}
                <div className="space-y-2">
                  <Label>Location Preview</Label>
                  <div className="rounded-lg overflow-hidden border">
                    {latitude && longitude ? (
                      <iframe
                        src={`https://www.google.com/maps/embed/v1/view?key=AIzaSyB3w5FQJTIJ5sxmV6WYP0XBsZxTC8vw_mE&center=${latitude},${longitude}&zoom=15&maptype=satellite`}
                        width="100%"
                        height="300"
                        style={{ border: 0 }}
                        loading="lazy"
                        title="Hotel Location Preview"
                      />
                    ) : (
                      <div className="h-300 bg-muted flex items-center justify-center">
                        <p className="text-muted-foreground">Enter coordinates to see location preview</p>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Note: Accurate coordinates help tourists find your hotel easily
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="latitude">Latitude</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      placeholder="e.g., 28.6139"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="longitude">Longitude</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      placeholder="e.g., 77.2090"
                    />
                  </div>
                </div>
              </div>

              {/* Hotel Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Hotel Details
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="description">Hotel Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your hotel, its unique features, and what makes it special..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="checkInTime">Check-in Time</Label>
                    <Input
                      id="checkInTime"
                      type="time"
                      value={checkInTime}
                      onChange={(e) => setCheckInTime(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="checkOutTime">Check-out Time</Label>
                    <Input
                      id="checkOutTime"
                      type="time"
                      value={checkOutTime}
                      onChange={(e) => setCheckOutTime(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pricePerNight">Starting Price Per Night (₹)</Label>
                  <Input
                    id="pricePerNight"
                    type="number"
                    value={pricePerNight}
                    onChange={(e) => setPricePerNight(e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Amenities */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Wifi className="h-5 w-5" />
                  Amenities
                </h3>
                <p className="text-sm text-muted-foreground">Select available amenities at your hotel</p>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {amenityOptions.map(amenity => {
                    const IconComponent = amenity.icon;
                    return (
                      <div 
                        key={amenity.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors flex flex-col items-center gap-2 ${
                          selectedAmenities.includes(amenity.id)
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => handleAmenityToggle(amenity.id)}
                      >
                        <IconComponent className="h-5 w-5" />
                        <span className="text-sm text-center">{amenity.label}</span>
                        {selectedAmenities.includes(amenity.id) && (
                          <Badge variant="default" className="text-xs mt-1">Selected</Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Room Types */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Bed className="h-5 w-5" />
                      Room Types
                    </h3>
                    <p className="text-sm text-muted-foreground">Add different room types available at your hotel</p>
                  </div>
                  <Button type="button" variant="outline" onClick={handleAddRoomType}>
                    Add Room Type
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {roomTypes.map((roomType, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg">
                      <div className="md:col-span-4 flex justify-between items-start">
                        <h4 className="font-medium">Room Type #{index + 1}</h4>
                        {roomTypes.length > 1 && (
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleRemoveRoomType(index)}
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor={`roomName-${index}`}>Room Name *</Label>
                        <Input
                          id={`roomName-${index}`}
                          value={roomType.name}
                          onChange={(e) => handleRoomTypeChange(index, 'name', e.target.value)}
                          required
                          placeholder="e.g., Deluxe Room"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor={`roomPrice-${index}`}>Price Per Night (₹) *</Label>
                        <Input
                          id={`roomPrice-${index}`}
                          type="number"
                          value={roomType.price}
                          onChange={(e) => handleRoomTypeChange(index, 'price', e.target.value)}
                          required
                          placeholder="0"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor={`roomAvailability-${index}`}>Available Rooms *</Label>
                        <Input
                          id={`roomAvailability-${index}`}
                          type="number"
                          value={roomType.availability}
                          onChange={(e) => handleRoomTypeChange(index, 'availability', e.target.value)}
                          required
                          placeholder="0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Nearby Attractions */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Nearby Attractions
                </h3>
                <p className="text-sm text-muted-foreground">
                  Select famous monuments and tourist attractions near your hotel
                </p>
                
                <div className="space-y-2">
                  <Input
                    placeholder="Search attractions..."
                    value={searchAttraction}
                    onChange={(e) => setSearchAttraction(e.target.value)}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                  {filteredAttractions.map(attraction => (
                    <div 
                      key={attraction.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedAttractions.includes(attraction.id)
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => handleAttractionToggle(attraction.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{attraction.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {attraction.city}, {attraction.state}
                          </p>
                        </div>
                        {selectedAttractions.includes(attraction.id) && (
                          <Badge variant="default">Selected</Badge>
                        )}
                      </div>
                      <Badge variant="secondary" className="mt-2 text-xs">
                        {attraction.type.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))}
                </div>
                
                {selectedAttractions.length > 0 && (
                  <div className="pt-2">
                    <p className="text-sm font-medium mb-2">Selected Attractions:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedAttractions.map(attractionId => {
                        const attraction = mockAttractions.find(a => a.id === attractionId);
                        return attraction ? (
                          <Badge 
                            key={attractionId} 
                            variant="default" 
                            className="cursor-pointer"
                            onClick={() => handleAttractionToggle(attractionId)}
                          >
                            {attraction.name}
                            <X className="h-3 w-3 ml-1" />
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Images */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Hotel Images
                </h3>
                <p className="text-sm text-muted-foreground">Upload photos of your hotel (optional)</p>
                
                <div className="space-y-2">
                  <Input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      if (e.target.files) {
                        setImages(Array.from(e.target.files));
                      }
                    }}
                  />
                  {images.length > 0 && (
                    <p className="text-sm text-muted-foreground">
                      {images.length} image(s) selected
                    </p>
                  )}
                </div>
              </div>

              {/* Submit */}
              <Button 
                type="submit" 
                variant="saffron"
                size="lg"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Shield className="h-4 w-4 mr-2" />
                    Submit Hotel for Approval
                  </>
                )}
              </Button>

              <p className="text-sm text-muted-foreground text-center">
                Your hotel will be reviewed by our team and will be visible to users once approved.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}