import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Camera, CameraOff, Loader2, CheckCircle2, AlertCircle, UserPlus } from 'lucide-react';
import { studentApi, faceEmbeddingApi } from '@/db/api';
import { supabase } from '@/db/supabase';
import { loadFaceApiModels, detectFaces, descriptorToArray } from '@/lib/faceRecognition';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export default function SelfRegisterPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user, signIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Form state
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [branch, setBranch] = useState('');
  const [section, setSection] = useState('');
  const [year, setYear] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    loadFaceApiModels()
      .then(() => setModelsLoaded(true))
      .catch((err) => {
        console.error('Failed to load face recognition models:', err);
        setError('Failed to load face recognition models');
      });
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOn(true);
        setError('');
      }
    } catch (err) {
      console.error('Failed to access camera:', err);
      setError('Failed to access camera. Please grant camera permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !modelsLoaded) return;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;

    ctx.drawImage(videoRef.current, 0, 0);

    // Check if face is detected
    const detections = await detectFaces(videoRef.current);
    if (detections.length === 0) {
      toast({
        title: 'No Face Detected',
        description: 'Please position your face clearly in the camera',
        variant: 'destructive',
      });
      return;
    }

    const imageData = canvas.toDataURL('image/jpeg');
    setCapturedImages((prev) => [...prev, imageData]);
    
    toast({
      title: 'Photo Captured',
      description: `${capturedImages.length + 1} photo(s) captured`,
    });

    if (capturedImages.length + 1 >= 5) {
      stopCamera();
      toast({
        title: 'Capture Complete',
        description: 'Minimum 5 photos captured. You can now submit the form.',
      });
    }
  };

  const removePhoto = (index: number) => {
    setCapturedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validate
      if (capturedImages.length < 5) {
        setError('Please capture at least 5 photos');
        setLoading(false);
        return;
      }

      if (password !== confirmPassword) {
        setError('Passwords do not match');
        setLoading(false);
        return;
      }

      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        setError('Username can only contain letters, numbers, and underscores');
        setLoading(false);
        return;
      }

      // Sign up user
      const { error: signUpError } = await signIn(username, password);
      if (signUpError) {
        // Try to sign up if login fails
        const email = `${username}@miaoda.com`;
        const { error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username }
          }
        });
        
        if (authError) throw authError;

        // Login after signup
        await signIn(username, password);
      }

      // Get current user
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) throw new Error('Failed to get user');

      // Create student record
      const student = await studentApi.createStudent({
        full_name: fullName,
        age: Number.parseInt(age),
        branch,
        section,
        year: Number.parseInt(year),
        user_id: currentUser.id,
      });

      if (!student) throw new Error('Failed to create student record');

      // Process and save face embeddings
      for (let i = 0; i < capturedImages.length; i++) {
        const imageData = capturedImages[i];
        
        // Convert base64 to blob
        const response = await fetch(imageData);
        const blob = await response.blob();
        
        // Upload to storage
        const filename = `${student.id}_${Date.now()}_${i}.jpg`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('uymqmqxycciuhifnvnwa_student_images')
          .upload(filename, blob);

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('uymqmqxycciuhifnvnwa_student_images')
          .getPublicUrl(filename);

        // Extract face embedding
        const img = new Image();
        img.src = imageData;
        await new Promise((resolve) => {
          img.onload = resolve;
        });

        const detections = await detectFaces(img);
        if (detections.length > 0) {
          const descriptor = descriptorToArray(detections[0].descriptor);
          
          await faceEmbeddingApi.createEmbedding({
            student_id: student.id,
            embedding: descriptor,
            image_url: urlData.publicUrl,
          });
        }
      }

      toast({
        title: 'Registration Successful',
        description: 'Your account has been created and face data saved',
      });

      navigate('/');
    } catch (err) {
      console.error('Registration failed:', err);
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="container mx-auto max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Student Self-Registration</CardTitle>
            <CardDescription>
              Create your account and register your face for attendance tracking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Account Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Account Information</h3>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">Username *</Label>
                    <Input
                      id="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Choose a username"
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
                      placeholder="At least 6 characters"
                      required
                      disabled={loading}
                      minLength={6}
                    />
                  </div>
                  <div className="space-y-2 xl:col-span-2">
                    <Label htmlFor="confirmPassword">Confirm Password *</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      required
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Personal Information</h3>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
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
                      max="150"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="branch">Branch *</Label>
                    <Input
                      id="branch"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      placeholder="e.g., Computer Science"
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
                      placeholder="e.g., A"
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="year">Year *</Label>
                    <Select value={year} onValueChange={setYear} required disabled={loading}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1st Year</SelectItem>
                        <SelectItem value="2">2nd Year</SelectItem>
                        <SelectItem value="3">3rd Year</SelectItem>
                        <SelectItem value="4">4th Year</SelectItem>
                        <SelectItem value="5">5th Year</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Face Capture */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Face Capture</h3>
                  <Badge variant={capturedImages.length >= 5 ? 'default' : 'secondary'}>
                    {capturedImages.length} / 5-10 photos
                  </Badge>
                </div>
                
                <div className="relative bg-muted rounded-lg overflow-hidden aspect-video">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {!isCameraOn && (
                    <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
                      <CameraOff className="w-16 h-16 text-muted-foreground" />
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  {!isCameraOn ? (
                    <Button type="button" onClick={startCamera} disabled={!modelsLoaded || loading}>
                      <Camera className="w-4 h-4 mr-2" />
                      Start Camera
                    </Button>
                  ) : (
                    <>
                      <Button type="button" onClick={capturePhoto} disabled={loading || capturedImages.length >= 10}>
                        <Camera className="w-4 h-4 mr-2" />
                        Capture Photo
                      </Button>
                      <Button type="button" onClick={stopCamera} variant="outline" disabled={loading}>
                        <CameraOff className="w-4 h-4 mr-2" />
                        Stop Camera
                      </Button>
                    </>
                  )}
                </div>

                {capturedImages.length > 0 && (
                  <div className="grid grid-cols-3 xl:grid-cols-5 gap-2">
                    {capturedImages.map((img, index) => (
                      <div key={index} className="relative group">
                        <img src={img} alt={`Captured ${index + 1}`} className="w-full h-24 object-cover rounded" />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removePhoto(index)}
                          disabled={loading}
                        >
                          ×
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Capture 5-10 clear photos of your face from different angles for better recognition accuracy.
                  </AlertDescription>
                </Alert>
              </div>

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={loading || capturedImages.length < 5}
                  className="flex-1"
                >
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {loading ? 'Registering...' : 'Complete Registration'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/login')}
                  disabled={loading}
                >
                  Back to Login
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
