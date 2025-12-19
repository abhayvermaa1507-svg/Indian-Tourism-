import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePuterAuth } from '@/lib/puterAuth';
import { puterUploadFile, generateId, saveTourGuide, updateUserProfile } from '@/lib/puter';
import { sendRealOTP, verifyRealOTP } from '@/lib/realOTP';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, MapPin, Phone, Mail, Camera, Clock, DollarSign, Languages, Award, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface State {
  id: string;
  name: string;
}

interface Attraction {
  id: string;
  name: string;
  city: string | null;
}

const languageOptions = [
  'Hindi', 'English', 'Bengali', 'Telugu', 'Marathi', 'Tamil', 'Urdu', 'Gujarati', 
  'Malayalam', 'Kannada', 'Odia', 'Punjabi', 'Assamese', 'Maithili', 'Sanskrit',
  'French', 'German', 'Spanish', 'Japanese', 'Chinese'
];

const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Mock data for states and attractions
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

const mockAttractions: Attraction[] = [
  { id: '1', name: 'Red Fort', city: 'Delhi' },
  { id: '2', name: 'India Gate', city: 'Delhi' },
  { id: '3', name: 'Taj Mahal', city: 'Agra' },
  { id: '4', name: 'Gateway of India', city: 'Mumbai' },
  { id: '5', name: 'Marine Drive', city: 'Mumbai' },
  { id: '6', name: 'Hawa Mahal', city: 'Jaipur' },
  { id: '7', name: 'City Palace', city: 'Jaipur' },
  { id: '8', name: 'Golden Temple', city: 'Amritsar' },
  { id: '9', name: 'Mysore Palace', city: 'Mysore' },
  { id: '10', name: 'Charminar', city: 'Hyderabad' },
];

export default function GuideRegistration() {
  const navigate = useNavigate();
  const { user } = usePuterAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [states] = useState<State[]>(mockStates);
  const [attractions] = useState<Attraction[]>(mockAttractions);
  const [filteredAttractions, setFilteredAttractions] = useState<Attraction[]>(mockAttractions);

  // Form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [selectedMonuments, setSelectedMonuments] = useState<string[]>([]);
  const [entryPriceIndian, setEntryPriceIndian] = useState('');
  const [entryPriceForeign, setEntryPriceForeign] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [dailyRate, setDailyRate] = useState('');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [experience, setExperience] = useState('');
  const [availabilityTimings, setAvailabilityTimings] = useState<Record<string, string>>({});
  const [shortBio, setShortBio] = useState('');
  const [historicalDetails, setHistoricalDetails] = useState('');
  const [certifications, setCertifications] = useState('');
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);

  useEffect(() => {
    // Load saved signup data
    const savedData = sessionStorage.getItem('guide_signup_data');
    if (savedData && user) {
      const data = JSON.parse(savedData);
      setFullName(data.fullName || user.username);
      setPhone(data.phone || '');
      setEmail(data.email || user.email);
    } else if (user) {
      setFullName(user.username);
      setEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    if (selectedState) {
      const filtered = attractions.filter(a => {
        const stateObj = states.find(s => s.id === selectedState);
        return a.city?.toLowerCase().includes(stateObj?.name.toLowerCase() || '');
      });
      setFilteredAttractions(filtered);
    }
  }, [selectedState, attractions, states]);

  const handleSendOTP = async () => {
    if (!phone || phone.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }

    try {
      const result = await sendRealOTP(phone);
      
      if (result.success) {
        setOtpSent(true);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      toast.error('Failed to send OTP. Please try again.');
    }
  };

  const handleVerifyOTP = () => {
    if (!otp || otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    const result = verifyRealOTP(phone, otp);
    
    if (result.success) {
      setPhoneVerified(true);
      toast.success(result.message);
    } else {
      toast.error(result.message);
      
      // If max attempts exceeded, reset OTP state
      if (result.message.includes('exceeded')) {
        setOtpSent(false);
        setOtp('');
      }
    }
  };

  const handleLanguageToggle = (lang: string) => {
    setSelectedLanguages(prev => 
      prev.includes(lang) 
        ? prev.filter(l => l !== lang)
        : [...prev, lang]
    );
  };

  const handleMonumentToggle = (monumentId: string) => {
    setSelectedMonuments(prev => 
      prev.includes(monumentId) 
        ? prev.filter(m => m !== monumentId)
        : [...prev, monumentId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!phoneVerified) {
      toast.error('Please verify your phone number first');
      return;
    }

    if (selectedMonuments.length === 0) {
      toast.error('Please select at least one monument');
      return;
    }

    if (selectedLanguages.length === 0) {
      toast.error('Please select at least one language');
      return;
    }

    setIsLoading(true);

    try {
      // Upload profile photo if provided
      let photoPath = null;
      if (profilePhoto) {
        const result = await puterUploadFile(profilePhoto);
        if (result.success && result.path) {
          photoPath = result.path;
        }
      }

      // Create tour guide profile
      const guideId = generateId();
      const guideData = {
        id: guideId,
        user_id: user?.id || guideId,
        full_name: fullName,
        phone: phone,
        phone_verified: phoneVerified,
        email: email,
        profile_photo: photoPath,
        state_id: selectedState,
        state: states.find(s => s.id === selectedState)?.name || '',
        district: district,
        city: city,
        monument_ids: selectedMonuments,
        nearby_monuments: selectedMonuments.map(id => 
          attractions.find(a => a.id === id)?.name || ''
        ),
        entry_prices: {
          indian: parseFloat(entryPriceIndian) || 0,
          foreign: parseFloat(entryPriceForeign) || 0,
        },
        hourly_rate: parseFloat(hourlyRate) || 0,
        daily_rate: parseFloat(dailyRate) || 0,
        languages_spoken: selectedLanguages,
        years_of_experience: parseInt(experience) || 0,
        availability_timings: availabilityTimings,
        short_bio: shortBio,
        historical_details: historicalDetails,
        certifications: certifications.split(',').map(c => c.trim()).filter(Boolean),
        verified: false,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const result = await saveTourGuide(guideId, guideData);

      if (!result.success) {
        throw new Error(result.error || 'Failed to save guide profile');
      }

      // Also update user profile with guide information
      if (user) {
        const profileResult = await updateUserProfile(user.id, {
          phone: phone,
          bio: shortBio,
          profile_photo: photoPath
        });
        
        if (!profileResult.success) {
          console.warn('Failed to update user profile:', profileResult.error);
        }
      }

      // Notify admin of new tour guide registration
      try {
        const { emailService } = await import('@/lib/emailService');
        await emailService.sendNewTourGuideNotificationToAdmin(fullName, email);
      } catch (notificationError) {
        console.error('Failed to notify admin:', notificationError);
      }

      // Clear session storage
      sessionStorage.removeItem('guide_signup_data');

      toast.success('Registration successful! Your profile will be reviewed by our team.');
      navigate('/profile');
    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-display font-bold mb-2">Tour Guide Registration</h1>
          <p className="text-muted-foreground">Join as an expert tour guide and showcase India's heritage</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Complete Your Profile</CardTitle>
            <CardDescription>Fill in your details to become a verified tour guide</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Basic Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      placeholder="Enter your full name"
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
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                {/* Phone Verification */}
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

                <div className="space-y-2">
                  <Label htmlFor="profilePhoto">Profile Photo (Optional)</Label>
                  <Input
                    id="profilePhoto"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProfilePhoto(e.target.files?.[0] || null)}
                  />
                </div>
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
                    <Label htmlFor="city">City/Place *</Label>
                    <Input
                      id="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      placeholder="Enter city or place"
                    />
                  </div>
                </div>
              </div>

              {/* Monument Selection */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Nearby Famous Monuments</h3>
                <p className="text-sm text-muted-foreground">
                  Select monuments or heritage sites you can guide visitors to
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredAttractions.map((attraction) => (
                    <div 
                      key={attraction.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedMonuments.includes(attraction.id)
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => handleMonumentToggle(attraction.id)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{attraction.name}</span>
                        {selectedMonuments.includes(attraction.id) && (
                          <Badge variant="default" className="text-xs">Selected</Badge>
                        )}
                      </div>
                      {attraction.city && (
                        <p className="text-sm text-muted-foreground mt-1">{attraction.city}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Entry Prices & Service Charges
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="entryPriceIndian">Entry Price for Indian Tourists (₹)</Label>
                    <Input
                      id="entryPriceIndian"
                      type="number"
                      value={entryPriceIndian}
                      onChange={(e) => setEntryPriceIndian(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="entryPriceForeign">Entry Price for Foreign Tourists (₹)</Label>
                    <Input
                      id="entryPriceForeign"
                      type="number"
                      value={entryPriceForeign}
                      onChange={(e) => setEntryPriceForeign(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="hourlyRate">Hourly Rate (₹/hour)</Label>
                    <Input
                      id="hourlyRate"
                      type="number"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="dailyRate">Daily Rate (₹/day)</Label>
                    <Input
                      id="dailyRate"
                      type="number"
                      value={dailyRate}
                      onChange={(e) => setDailyRate(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              {/* Languages & Experience */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Languages className="h-5 w-5" />
                  Languages & Experience
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <Label>Languages Spoken *</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mt-2">
                      {languageOptions.map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          className={`p-2 text-sm rounded-md border transition-colors ${
                            selectedLanguages.includes(lang)
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border hover:border-primary/50'
                          }`}
                          onClick={() => handleLanguageToggle(lang)}
                        >
                          {lang}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="experience">Years of Experience</Label>
                    <Input
                      id="experience"
                      type="number"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="certifications">Certifications/Awards (comma separated)</Label>
                    <Input
                      id="certifications"
                      value={certifications}
                      onChange={(e) => setCertifications(e.target.value)}
                      placeholder="Government certified guide, Best tour guide award 2023..."
                    />
                  </div>
                </div>
              </div>

              {/* Availability */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Availability Timings
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {weekDays.map((day) => (
                    <div key={day} className="space-y-2">
                      <Label htmlFor={`timing-${day}`}>{day}</Label>
                      <Input
                        id={`timing-${day}`}
                        value={availabilityTimings[day] || ''}
                        onChange={(e) => setAvailabilityTimings(prev => ({
                          ...prev,
                          [day]: e.target.value
                        }))}
                        placeholder="e.g., 9:00 AM - 5:00 PM"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Bio & Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  About You
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="shortBio">Short Bio *</Label>
                  <Textarea
                    id="shortBio"
                    value={shortBio}
                    onChange={(e) => setShortBio(e.target.value)}
                    required
                    rows={3}
                    placeholder="Tell tourists about yourself, your passion for guiding, and what makes you unique..."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="historicalDetails">Historical Knowledge & Travel Tips *</Label>
                  <Textarea
                    id="historicalDetails"
                    value={historicalDetails}
                    onChange={(e) => setHistoricalDetails(e.target.value)}
                    required
                    rows={4}
                    placeholder="Share important historical facts, travel tips, best visiting times, local insights..."
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                variant="saffron"
                size="lg"
                className="w-full"
                disabled={isLoading || !phoneVerified}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Award className="h-4 w-4 mr-2" />
                    Complete Registration
                  </>
                )}
              </Button>

              <p className="text-sm text-muted-foreground text-center">
                Your profile will be reviewed by our team. You'll be notified once approved.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}