import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePuterAuth } from '@/lib/puterAuth';
import { puterGetCurrentUser } from '@/lib/puter';
import { emailService } from '@/lib/emailService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Loader2, Mail, User, Lock, Eye, EyeOff, 
  Chrome, Shield, MapPin, UserCircle, Briefcase, ArrowRight, Bed
} from 'lucide-react';
import { z } from 'zod';


const GoogleIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

const emailSchema = z.string().email('Please enter a valid email address');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');
const nameSchema = z.string().min(2, 'Name must be at least 2 characters');

export default function Auth() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signUp, signIn, signInWithGoogle, loading } = usePuterAuth();
  
  const [isLoading, setIsLoading] = useState(false);
  const [authMode, setAuthMode] = useState<'email'>('email');
  const [userRole, setUserRole] = useState<'tourist' | 'tour_guide' | 'hotel_partner' | 'admin'>('tourist');  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    // Check if user is already authenticated
    if (!loading) {
      const redirectTo = searchParams.get('redirect');
      if (redirectTo) {
        navigate(redirectTo);
      }
    }
  }, [loading, navigate, searchParams]);

  const validateForm = (isSignUp: boolean) => {
    const newErrors: Record<string, string> = {};
    
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) {
      newErrors.email = emailResult.error.errors[0].message;
    }
    
    const passwordResult = passwordSchema.safeParse(password);
    if (!passwordResult.success) {
      newErrors.password = passwordResult.error.errors[0].message;
    }
    
    if (isSignUp) {
      const nameResult = nameSchema.safeParse(fullName);
      if (!nameResult.success) {
        newErrors.fullName = nameResult.error.errors[0].message;
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm(true)) return;

    setIsLoading(true);

    try {
      const result = await signUp(fullName, email, password, userRole);
      
      if (result.success && result.user) {
        // Send welcome email
        try {
          if (result.user.role === 'admin') {
            // Send special welcome email for admin
            await emailService.sendEmail(
              result.user.email,
              'Welcome Admin - Incredible India Tourism',
              `
Dear ${result.user.username},

Welcome to Incredible India Tourism as the Super Admin!

You now have full control over the entire platform. You can manage all hotels, tour guides, users, and content.

Key responsibilities include:
- Approving new hotel registrations
- Verifying tour guide profiles
- Managing user accounts
- Overseeing all platform content

Please ensure you keep your credentials secure and follow all security protocols.

Best regards,
The Incredible India Tourism Team
              `.trim()
            );
          } else {
            await emailService.sendWelcomeEmail(result.user.email, result.user.username);
          }
        } catch (emailError) {
          console.error('Failed to send welcome email:', emailError);
          // Don't throw error for email failure, just log it
        }
        
        // Redirect based on user role
        if (userRole === 'tour_guide') {
          // Store basic info in session storage for the registration form
          sessionStorage.setItem('guide_signup_data', JSON.stringify({
            email,
            password,
            fullName,
          }));
          toast.success('Account created successfully! Please complete your guide profile.');
          navigate('/guide-registration');
        } else if (userRole === 'hotel_partner') {
          toast.success('Account created successfully! Please register your hotel.');
          navigate('/hotel-registration');
        } else if (userRole === 'admin') {
          toast.success('Admin account created successfully! Welcome to Incredible India Tourism.');
          navigate('/admin');
        } else {
          toast.success('Account created successfully! Welcome to Incredible India Tourism.');
          navigate('/');
        }
      } else {
        toast.error(result.error || 'Failed to create account');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to create account');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm(false)) return;

    setIsLoading(true);

    try {
      const result = await signIn(email, password);
      
      if (result.success) {
        // Send welcome back email
        try {
          const currentUser = puterGetCurrentUser();
          if (currentUser) {
            await emailService.sendWelcomeEmail(currentUser.email, currentUser.username);
          }
        } catch (emailError) {
          console.error('Failed to send welcome back email:', emailError);
          // Don't throw error for email failure, just log it
        }
        
        toast.success('Welcome back! You have been signed in successfully.');
        navigate('/');
      } else {
        toast.error(result.error || 'Invalid credentials');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const result = await signInWithGoogle();
    
    if (!result.success) {
      toast.error(result.error || 'Failed to sign in with Google');
    } else {
      toast.success('Welcome! Signed in with Google.');
      // Redirect based on user role
      // This would be determined by the Google user data
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="mx-auto h-16 w-16 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center mb-4">
            <MapPin className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Incredible India Tourism</h1>
          <p className="mt-2 text-gray-600">
            Sign in to your account
          </p>
        </div>

        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">
              Email Authentication
            </CardTitle>
            <CardDescription className="text-center">
              Select your role and authenticate
            </CardDescription>
          </CardHeader>
                    
          <CardContent className="space-y-4">
            {/* Role Selection */}
            <div className="space-y-2">
              <Label>Select Your Role</Label>
              <RadioGroup 
                defaultValue="tourist" 
                onValueChange={(value) => setUserRole(value as 'tourist' | 'tour_guide' | 'hotel_partner' | 'admin')}
                className="grid grid-cols-4 gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="tourist" id="tourist" />
                  <Label htmlFor="tourist" className="flex items-center gap-2 cursor-pointer">
                    <UserCircle className="h-4 w-4" />
                    Tourist
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="tour_guide" id="tour_guide" />
                  <Label htmlFor="tour_guide" className="flex items-center gap-2 cursor-pointer">
                    <Briefcase className="h-4 w-4" />
                    Tour Guide
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="hotel_partner" id="hotel_partner" />
                  <Label htmlFor="hotel_partner" className="flex items-center gap-2 cursor-pointer">
                    <Bed className="h-4 w-4" />
                    Hotel Partner
                  </Label>
                </div>
                {email === (import.meta.env.VITE_SUPER_ADMIN_EMAIL || 'krish141213@gmail.com') && (
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="admin" id="admin" />
                    <Label htmlFor="admin" className="flex items-center gap-2 cursor-pointer">
                      <Shield className="h-4 w-4" />
                      Admin
                    </Label>
                  </div>
                )}
              </RadioGroup>
            </div>
              
              <div className="space-y-4 mt-4">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="full-name">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="full-name"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    {errors.fullName && <p className="text-sm text-red-500">{errors.fullName}</p>}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
                
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <Separator className="w-full" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      Or continue with
                    </span>
                  </div>
                </div>
                
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                >
                  <GoogleIcon />
                  <span className="ml-2">Sign in with Google</span>
                </Button>
                
                <div className="text-center text-sm">
                  Already have an account?{' '}
                  <button
                    onClick={handleSignIn}
                    className="text-orange-600 hover:text-orange-500 font-medium"
                    disabled={isLoading}
                  >
                    Sign in
                  </button>
                </div>
              </div>
            
            {/* Security Notice */}
            <Alert className="border-green-200 bg-green-50">
              <Lock className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>Secure Authentication:</strong> All data is encrypted and stored securely in Puter Cloud.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
        
        <p className="mt-8 text-center text-sm text-gray-600">
          By continuing, you agree to our{' '}
          <a href="#" className="font-medium text-orange-600 hover:text-orange-500">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="#" className="font-medium text-orange-600 hover:text-orange-500">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </div>
  );
}