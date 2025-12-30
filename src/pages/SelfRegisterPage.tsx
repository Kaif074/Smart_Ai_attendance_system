import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Camera, CameraOff, Loader2, CheckCircle2 } from 'lucide-react';
import { loadModels, detectFace, getFaceEmbedding, captureImageFromVideo } from '@/utils/faceRecognition';
import { studentApi, faceEmbeddingApi } from '@/db/api';
import { useToast } from '@/hooks/use-toast';

export default function SelfRegisterPage() {
  const navigate = useNavigate();
  const { signUp, signIn } = useAuth();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);

  // Form data
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [branch, setBranch] = useState('');
  const [section, setSection] = useState('');
  const [year, setYear] = useState('');

  // Face capture
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [captureProgress, setCaptureProgress] = useState(0);
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    loadModels();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (error) {
      console.error('Failed to start camera:', error);
      toast({
        title: 'Camera Error',
        description: 'Could not access camera. Please grant permission.',
        variant: 'destructive',
      });
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setCameraActive(false);
    }
  };

  const capturePhotos = async () => {
    if (!videoRef.current || !cameraActive) return;

    setCapturing(true);
    const photos: string[] = [];
    const totalPhotos = 8;

    for (let i = 0; i < totalPhotos; i++) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      try {
        const detection = await detectFace(videoRef.current);
        if (detection) {
          const imageData = await captureImageFromVideo(videoRef.current);
          photos.push(imageData);
          setCapturedPhotos([...photos]);
          setCaptureProgress(((i + 1) / totalPhotos) * 100);
        } else {
          i--;
        }
      } catch (error) {
        console.error('Capture error:', error);
      }
    }

    setCapturing(false);
    stopCamera();
    toast({
      title: 'Success',
      description: `Captured ${photos.length} photos successfully`,
    });
  };

  const handleRetakePhotos = async () => {
    setCapturedPhotos([]);
    setCaptureProgress(0);
    await startCamera();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (step === 1) {
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        toast({
          title: 'Invalid Username',
          description: 'Username can only contain letters, numbers, and underscores',
          variant: 'destructive',
        });
        return;
      }
      
      if (password.length < 6) {
        toast({
          title: 'Invalid Password',
          description: 'Password must be at least 6 characters',
          variant: 'destructive',
        });
        return;
      }
      
      setStep(2);
    } else if (step === 2) {
      setStep(3);
      await startCamera();
    } else if (step === 3) {
      await completeRegistration();
    }
  };

  const completeRegistration = async () => {
    setLoading(true);

    try {
      const authResult = await signUp(username, password);
      
      if (authResult.error) {
        throw new Error(authResult.error.message || 'Failed to create account');
      }

      // After signup, sign in to get the user
      const signInResult = await signIn(username, password);
      if (signInResult.error) {
        throw new Error('Account created but failed to sign in');
      }

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Failed to get user data');

      const student = await studentApi.createStudent({
        user_id: user.id,
        student_id: `STU${Date.now()}`,
        full_name: fullName,
        age: Number.parseInt(age),
        branch,
        section,
        year: Number.parseInt(year),
      });

      if (!student) throw new Error('Failed to create student record');

      for (const photo of capturedPhotos) {
        if (!videoRef.current) continue;
        
        const img = new Image();
        img.src = photo;
        await new Promise(resolve => { img.onload = resolve; });
        
        const detection = await detectFace(img as any);
        if (detection) {
          const embedding = getFaceEmbedding(detection);
          await faceEmbeddingApi.createEmbedding({
            student_id: student.id,
            embedding,
            image_url: photo,
          });
        }
      }

      toast({
        title: 'Registration Complete',
        description: 'Your account has been created successfully',
      });

      navigate('/');
    } catch (error: any) {
      console.error('Registration error:', error);
      toast({
        title: 'Registration Failed',
        description: error.message || 'An error occurred during registration',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Student Self-Registration</CardTitle>
          <CardDescription>
            Step {step} of 3: {step === 1 ? 'Account Details' : step === 2 ? 'Personal Information' : 'Face Capture'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {step === 1 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="username">Username *</Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="age">Age *</Label>
                    <Input
                      id="age"
                      type="number"
                      min="1"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="branch">Branch *</Label>
                    <Input
                      id="branch"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="section">Section *</Label>
                    <Input
                      id="section"
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="year">Year *</Label>
                    <Select value={year} onValueChange={setYear} required disabled={loading}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1st Year</SelectItem>
                        <SelectItem value="2">2nd Year</SelectItem>
                        <SelectItem value="3">3rd Year</SelectItem>
                        <SelectItem value="4">4th Year</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="relative bg-muted rounded-lg overflow-hidden aspect-video">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {!cameraActive && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <CameraOff className="w-16 h-16 text-muted-foreground" />
                    </div>
                  )}
                </div>

                {capturedPhotos.length > 0 && (
                  <div>
                    <Progress value={captureProgress} className="mb-2" />
                    <p className="text-sm text-muted-foreground text-center">
                      Captured {capturedPhotos.length} / 8 photos
                    </p>
                  </div>
                )}

                {cameraActive && !capturing && capturedPhotos.length === 0 && (
                  <Button type="button" onClick={capturePhotos} className="w-full">
                    <Camera className="w-4 h-4 mr-2" />
                    Start Capture
                  </Button>
                )}

                {capturing && (
                  <Alert>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <AlertDescription>
                      Capturing photos... Please look at the camera
                    </AlertDescription>
                  </Alert>
                )}

                {capturedPhotos.length === 8 && (
                  <>
                    <Alert>
                      <CheckCircle2 className="h-4 w-4" />
                      <AlertDescription>
                        All photos captured successfully! Click Register to complete.
                      </AlertDescription>
                    </Alert>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleRetakePhotos}
                      className="w-full"
                      disabled={loading}
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Retake Photos
                    </Button>
                  </>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-4">
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  disabled={loading || capturing}
                >
                  Back
                </Button>
              )}
              <Button
                type="submit"
                className="flex-1"
                disabled={loading || capturing || (step === 3 && capturedPhotos.length < 8)}
              >
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {step === 3 ? 'Register' : 'Next'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
