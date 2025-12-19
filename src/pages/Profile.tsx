import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePuterAuth } from '@/lib/puterAuth';
import { getUserProfile, updateUserProfile, getUserFavorites } from '@/lib/puter';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, Camera, MapPin, Phone, Mail, Calendar, Edit2, Save, X, User, Heart } from 'lucide-react';

interface UserProfile {
  id: string;
  username: string;
  email: string;
  phone: string | null;
  bio: string | null;
  preferred_language: string | null;
  favorite_states: string[] | null;
  profile_photo: string | null;
  travel_interests: string[] | null;
  country: string | null;
  state: string | null;
  created_at: string;
  updated_at: string | null;
  role: 'tourist' | 'tour_guide' | 'admin';
}

export default function Profile() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = usePuterAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);
  
  // Form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    try {
      // Fetch profile from Puter KV store
      const userProfile = await getUserProfile(user.id);
      
      if (userProfile) {
        const profileData: UserProfile = {
          id: userProfile.id,
          username: userProfile.username,
          email: userProfile.email,
          phone: userProfile.phone || null,
          bio: userProfile.bio || null,
          preferred_language: userProfile.preferred_language || null,
          favorite_states: userProfile.favorite_states || [],
          profile_photo: userProfile.profile_photo || null,
          travel_interests: userProfile.travel_interests || [],
          country: userProfile.country || null,
          state: userProfile.state || null,
          created_at: userProfile.createdAt,
          updated_at: userProfile.updatedAt || null,
          role: userProfile.role
        };
        
        setProfile(profileData);
        setFullName(profileData.username);
        setPhone(profileData.phone || '');
        setBio(profileData.bio || '');
      } else {
        // Fallback to basic user data
        const profileData: UserProfile = {
          id: user.id,
          username: user.username,
          email: user.email,
          phone: null,
          bio: null,
          preferred_language: null,
          favorite_states: [],
          profile_photo: null,
          travel_interests: [],
          country: null,
          state: null,
          created_at: user.createdAt,
          updated_at: null,
          role: user.role
        };
        
        setProfile(profileData);
        setFullName(profileData.username);
        setPhone(profileData.phone || '');
        setBio(profileData.bio || '');
      }
      
      // Fetch favorite count
      const favorites = await getUserFavorites(user.id);
      setFavoriteCount(favorites.length);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    
    setSaving(true);
    
    try {
      // Save to Puter KV store
      const profileUpdate = {
        username: fullName,
        phone: phone || null,
        bio: bio || null
      };
      
      const result = await updateUserProfile(user.id, profileUpdate);
      
      if (result.success && result.profile) {
        const updatedProfile: UserProfile = {
          id: result.profile.id,
          username: result.profile.username,
          email: result.profile.email,
          phone: result.profile.phone || null,
          bio: result.profile.bio || null,
          preferred_language: result.profile.preferred_language || null,
          favorite_states: result.profile.favorite_states || [],
          profile_photo: result.profile.profile_photo || null,
          travel_interests: result.profile.travel_interests || [],
          country: result.profile.country || null,
          state: result.profile.state || null,
          created_at: result.profile.createdAt,
          updated_at: result.profile.updatedAt || null,
          role: result.profile.role
        };
        
        setProfile(updatedProfile);
        setEditing(false);
        toast.success('Profile updated successfully!');
      } else {
        throw new Error(result.error || 'Failed to update profile');
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (name: string, email: string) => {
    if (name) {
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return email.substring(0, 2).toUpperCase() || 'U';
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-br from-primary via-primary/80 to-accent overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200')] bg-cover bg-center opacity-20" />
      </div>

      <div className="container mx-auto px-4 -mt-24 relative z-10 pb-24">
        <div className="max-w-4xl mx-auto">
          {/* Profile Card */}
          <Card className="border-0 shadow-xl mb-8">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                {/* Avatar */}
                <div className="relative group">
                  <Avatar className="h-32 w-32 border-4 border-background shadow-lg">
                    <AvatarImage src="" alt="Profile" />
                    <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-display">
                      {getInitials(profile?.username || '', user.email)}
                    </AvatarFallback>
                  </Avatar>
                  <button className="absolute bottom-0 right-0 h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="h-5 w-5" />
                  </button>
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h1 className="font-display text-3xl font-bold text-foreground mb-1">
                        {profile?.username || 'Traveler'}
                      </h1>
                      <p className="text-muted-foreground flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        {user.email}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary">
                          {user.role === 'tour_guide' ? 'Tour Guide' : 'Tourist'}
                        </Badge>
                        {profile?.phone && (
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            Verified
                          </Badge>
                        )}
                      </div>
                    </div>
                    {!editing ? (
                      <Button variant="outline" onClick={() => setEditing(true)}>
                        <Edit2 className="h-4 w-4 mr-2" />
                        Edit Profile
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="ghost" onClick={() => setEditing(false)}>
                          <X className="h-4 w-4 mr-2" />
                          Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={saving}>
                          {saving ? (
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          ) : (
                            <Save className="h-4 w-4 mr-2" />
                          )}
                          Save
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Quick Stats */}
                  <div className="flex flex-wrap gap-4 mb-6">
                    {profile?.phone && (
                      <Badge variant="secondary" className="flex items-center gap-2 py-2 px-4">
                        <Phone className="h-4 w-4" />
                        {profile.phone}
                      </Badge>
                    )}
                    <Badge variant="secondary" className="flex items-center gap-2 py-2 px-4">
                      <Calendar className="h-4 w-4" />
                      Joined {new Date(profile?.created_at || '').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </Badge>
                    <Badge variant="secondary" className="flex items-center gap-2 py-2 px-4">
                      <Heart className="h-4 w-4" />
                      {favoriteCount} Saved States
                    </Badge>
                    <Badge variant="secondary" className="flex items-center gap-2 py-2 px-4">
                      <User className="h-4 w-4" />
                      {user?.role === 'tour_guide' ? 'Tour Guide' : 'Tourist'}
                    </Badge>
                  </div>

                  {/* Bio */}
                  {!editing ? (
                    <p className="text-muted-foreground">
                      {profile?.bio || 'No bio yet. Tell us about your travel interests!'}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Edit Form */}
              {editing && (
                <div className="mt-8 pt-8 border-t border-border">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Tell us about your travel interests..."
                        rows={4}
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Travel Stats */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-0 shadow-card glass-card-hover">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Heart className="h-5 w-5 text-primary" />
                  Saved Places
                </CardTitle>
                <CardDescription>Your favorite destinations</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-display font-bold text-primary">{favoriteCount}</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-card glass-card-hover">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-accent" />
                  States Explored
                </CardTitle>
                <CardDescription>Your travel progress</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-display font-bold text-accent">{Math.min(favoriteCount, 28)} / 28</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-card glass-card-hover">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-gold" />
                  Itineraries
                </CardTitle>
                <CardDescription>Your planned trips</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-display font-bold text-gold">0</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}