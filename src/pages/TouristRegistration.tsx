import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePuterAuth } from '@/lib/puterAuth';
import { puterUploadFile, updateUserProfile } from '@/lib/puter';
import { sendRealOTP, verifyRealOTP } from '@/lib/realOTP';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, Globe, MapPin, Heart, Camera, Phone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface State {
  id: string;
  name: string;
}

const travelInterests = [
  'Heritage & Monuments', 'Temples & Spirituality', 'Wildlife & Nature', 'Adventure Sports',
  'Beach & Islands', 'Hill Stations', 'Culture & Festivals', 'Food & Cuisine',
  'Photography', 'Trekking & Hiking', 'Art & Craft', 'Historical Sites'
];

const languageOptions = [
  'Hindi', 'English', 'Bengali', 'Telugu', 'Marathi', 'Tamil', 'Gujarati', 'Malayalam', 
  'Kannada', 'Punjabi', 'French', 'German', 'Spanish', 'Japanese'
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

export default function TouristRegistration() {
  const navigate = useNavigate();
  const { user } = usePuterAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [states] = useState<State[]>(mockStates);

  // Form state
  const [fullName, setFullName] = useState('');
  const [country, setCountry] = useState('India');
  const [state, setState] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    // Set default values from user data
    setFullName(user.username);
  }, [user, navigate]);

  const handleInterestToggle = (interest: string) => {
    setSelectedInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error('Please sign in first');
      navigate('/auth');
      return;
    }

    if (selectedInterests.length === 0) {
      toast.error('Please select at least one travel interest');
      return;
    }

    if (!phoneVerified) {
      toast.error('Please verify your phone number');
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

      // Save tourist profile to Puter KV store
      const profileData = {
        username: fullName,
        phone: phone,
        phone_verified: phoneVerified,
        bio: bio || null,
        preferred_language: preferredLanguage,
        favorite_states: [],
        profile_photo: photoPath,
        travel_interests: selectedInterests,
        country: country,
        state: state || null
      };
      
      if (user) {
        const result = await updateUserProfile(user.id, profileData);
        
        if (!result.success) {
          throw new Error(result.error || 'Failed to save profile');
        }
      }

      toast.success('Profile completed successfully!');
      navigate('/');
    } catch (error: any) {
      console.error('Profile update error:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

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

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-display font-bold mb-2">Complete Your Tourist Profile</h1>
          <p className="text-muted-foreground">Tell us about your travel preferences</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Travel Profile</CardTitle>
            <CardDescription>Help us personalize your Incredible India experience</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Basic Information
                </h3>
                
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="country">Country *</Label>
                    <Input
                      id="country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      required
                      placeholder="e.g., India, USA, UK"
                    />
                  </div>

                  {country.toLowerCase() === 'india' && (
                    <div className="space-y-2">
                      <Label htmlFor="state">State (If in India)</Label>
                      <Select value={state} onValueChange={setState}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your state" />
                        </SelectTrigger>
                        <SelectContent>
                          {states.map(s => (
                            <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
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
                  <div className="flex items-center gap-2">
                    <Camera className="h-4 w-4 text-muted-foreground" />
                    <Input
                      id="profilePhoto"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setProfilePhoto(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
              </div>

              {/* Travel Interests */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  Travel Interests *
                </h3>
                <p className="text-sm text-muted-foreground">Select what you're interested in exploring</p>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {travelInterests.map(interest => (
                    <div key={interest} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`interest-${interest}`}
                        checked={selectedInterests.includes(interest)}
                        onChange={() => handleInterestToggle(interest)}
                        className="rounded"
                      />
                      <label htmlFor={`interest-${interest}`} className="text-sm cursor-pointer">
                        {interest}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-2">
                <Label htmlFor="bio">About You (Optional)</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  placeholder="Tell us a bit about yourself and your travel experiences..."
                />
              </div>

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
                    <MapPin className="h-4 w-4 mr-2" />
                    Complete Profile & Start Exploring
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}