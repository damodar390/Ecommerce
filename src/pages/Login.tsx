import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Package, Mail, Phone, User as UserIcon, Lock, CheckCircle2 } from 'lucide-react';

const Login: React.FC = () => {
  const { signInWithUsername, signUpWithUsername, signUp, verifyOtp, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [authType, setAuthType] = useState<'username' | 'email' | 'phone'>('username');

  const isPhone = (val: string) => /^\+?[1-9]\d{1,14}$/.test(val) || /^\d{10,12}$/.test(val);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    let result;
    if (authType === 'username') {
      result = await signInWithUsername(username, password);
    } else {
      const isPh = isPhone(emailOrPhone);
      result = await signIn(emailOrPhone, password, isPh);
    }
    setLoading(false);
    if (result.error) {
      if (authType !== 'username' && (result.error.message.toLowerCase().includes('confirm') || result.error.message.toLowerCase().includes('verify'))) {
        toast.info('Please verify your account first.');
        setShowOtp(true);
      } else {
        toast.error(result.error.message);
      }
    } else {
      toast.success('Logged in successfully');
      navigate(from, { replace: true });
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    let result;
    if (authType === 'username') {
      result = await signUpWithUsername(username, password);
    } else {
      const isPh = isPhone(emailOrPhone);
      result = await signUp(emailOrPhone, password, isPh);
    }
    setLoading(false);
    if (result.error) {
      toast.error(result.error.message);
    } else {
      if (authType === 'username') {
        toast.success('Registration successful. You can now login.');
      } else {
        toast.success(`OTP sent to your ${isPhone(emailOrPhone) ? 'phone' : 'email'}.`);
        setShowOtp(true);
      }
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const result = await verifyOtp(emailOrPhone, otp, 'signup');
    setLoading(false);
    if (result.error) {
      toast.error(result.error.message);
    } else {
      toast.success('Account verified successfully!');
      navigate(from, { replace: true });
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    const isPh = isPhone(emailOrPhone);
    const result = await signUp(emailOrPhone, password, isPh);
    setLoading(false);
    if (result.error) {
      toast.error(result.error.message);
    } else {
      toast.success('OTP resent successfully.');
    }
  };

  if (showOtp) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)] px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-primary/10 p-3 rounded-full">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl">Verify Account</CardTitle>
            <CardDescription>
              We've sent a 6-digit verification code to <span className="font-semibold text-foreground">{emailOrPhone}</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">Verification Code</Label>
                <Input
                  id="otp"
                  placeholder="000000"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="text-center text-2xl tracking-[0.5em] font-mono h-14"
                />
              </div>
              <Button className="w-full h-12 text-lg" type="submit" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </Button>
              <div className="flex flex-col gap-2">
                <Button 
                  variant="outline" 
                  className="w-full" 
                  type="button" 
                  disabled={loading}
                  onClick={handleResendOtp}
                >
                  Resend Code
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full" 
                  type="button" 
                  disabled={loading}
                  onClick={() => setShowOtp(false)}
                >
                  Back to Register
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center text-center space-y-2">
          <Link to="/" className="flex items-center gap-2 font-bold text-3xl text-primary">
            <Package className="h-8 w-8" />
            <span>TechStore</span>
          </Link>
          <p className="text-muted-foreground">Your ultimate destination for premium electronics</p>
        </div>

        <Card>
          <Tabs defaultValue="login" className="w-full">
            <CardHeader>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center mb-6">
                <div className="bg-muted p-1 rounded-lg flex gap-1">
                  <Button 
                    variant={authType === 'username' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className="h-8 px-3 text-xs gap-1.5"
                    onClick={() => setAuthType('username')}
                  >
                    <UserIcon className="h-3 w-3" />
                    Username
                  </Button>
                  <Button 
                    variant={authType === 'email' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className="h-8 px-3 text-xs gap-1.5"
                    onClick={() => { setAuthType('email'); if (!isPhone(emailOrPhone)) setEmailOrPhone(''); }}
                  >
                    <Mail className="h-3 w-3" />
                    Email
                  </Button>
                  <Button 
                    variant={authType === 'phone' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className="h-8 px-3 text-xs gap-1.5"
                    onClick={() => { setAuthType('phone'); if (emailOrPhone && !isPhone(emailOrPhone)) setEmailOrPhone(''); }}
                  >
                    <Phone className="h-3 w-3" />
                    Mobile
                  </Button>
                </div>
              </div>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  {authType === 'username' ? (
                    <div className="space-y-2">
                      <Label htmlFor="login-username">Username</Label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="login-username"
                          placeholder="e.g. john_doe"
                          required
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label htmlFor="login-email">{authType === 'email' ? 'Email Address' : 'Mobile Number'}</Label>
                      <div className="relative">
                        {authType === 'email' ? (
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        )}
                        <Input
                          id="login-email"
                          placeholder={authType === 'email' ? 'john@example.com' : '+91 9876543210'}
                          type={authType === 'email' ? 'email' : 'tel'}
                          required
                          value={emailOrPhone}
                          onChange={(e) => setEmailOrPhone(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="login-password">Password</Label>
                      <Button 
                        variant="link" 
                        className="p-0 h-auto text-xs text-primary hover:underline"
                        type="button"
                        onClick={() => toast.info("Password recovery is currently limited to admin assistance.")}
                      >
                        Forgot password?
                      </Button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="login-password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Button className="w-full h-11" type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form onSubmit={handleSignUp} className="space-y-4">
                  {authType === 'username' ? (
                    <div className="space-y-2">
                      <Label htmlFor="reg-username">Username</Label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="reg-username"
                          placeholder="e.g. john_doe"
                          required
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      <p className="text-[10px] text-muted-foreground">Only letters, digits, and _ allowed.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label htmlFor="reg-email">{authType === 'email' ? 'Email Address' : 'Mobile Number'}</Label>
                      <div className="relative">
                        {authType === 'email' ? (
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        )}
                        <Input
                          id="reg-email"
                          placeholder={authType === 'email' ? 'john@example.com' : '+91 9876543210'}
                          type={authType === 'email' ? 'email' : 'tel'}
                          required
                          value={emailOrPhone}
                          onChange={(e) => setEmailOrPhone(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      <p className="text-[10px] text-muted-foreground">An OTP will be sent for verification.</p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="reg-password">Create Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="reg-password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Button className="w-full h-11" type="submit" disabled={loading}>
                    {loading ? 'Sending OTP...' : 'Create Account'}
                  </Button>
                </form>
              </TabsContent>
            </CardContent>
            <CardFooter className="flex flex-col space-y-2 text-center text-xs text-muted-foreground">
              <p>By continuing, you agree to TechStore's Terms of Service and Privacy Policy.</p>
            </CardFooter>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default Login;
