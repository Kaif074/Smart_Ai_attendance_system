import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, UserCircle, Lock, GraduationCap, Camera, CameraOff, CheckCircle2, X, ArrowLeft } from 'lucide-react';
import { loadModels, detectFace, getFaceEmbedding, findBestMatch } from '@/utils/faceRecognition';
import { faceEmbeddingApi, attendanceApi, studentApi } from '@/db/api';
import { useToast } from '@/hooks/use-toast';
import type { FaceEmbedding } from '@/types';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // Live Attendance Dialog
  const [attendanceDialogOpen, setAttendanceDialogOpen] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [knownFaces, setKnownFaces] = useState<Array<{ id: string; embedding: number[]; label: string }>>([]);
  const [recognizedStudent, setRecognizedStudent] = useState<string | null>(null);
  const [attendanceMarked, setAttendanceMarked] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const from = (location.state as { from?: string })?.from || '/';

  useEffect(() => {
    return () => {
      stopAttendanceCamera();
    };
  }, []);

  const openLiveAttendance = async () => {
    setAttendanceDialogOpen(true);
    setRecognizedStudent(null);
    setAttendanceMarked(false);
    
    try {
      await loadModels();
      await loadKnownFaces();
      await startAttendanceCamera();
    } catch (error) {
      console.error('Failed to initialize live attendance:', error);
      toast({
        title: 'Error',
        description: 'Failed to start live attendance',
        variant: 'destructive',
      });
    }
  };

  const closeLiveAttendance = () => {
    stopAttendanceCamera();
    setAttendanceDialogOpen(false);
    setRecognizedStudent(null);
    setAttendanceMarked(false);
  };

  const loadKnownFaces = async () => {
    try {
      const embeddings = await faceEmbeddingApi.getAllEmbeddings();
      const faces = await Promise.all(
        embeddings.map(async (emb: FaceEmbedding) => {
          const student = await studentApi.getStudentById(emb.student_id);
          return {
            id: emb.student_id,
            embedding: emb.embedding,
            label: student?.full_name || 'Unknown',
          };
        })
      );
      setKnownFaces(faces);
    } catch (error) {
      console.error('Failed to load known faces:', error);
    }
  };

  const startAttendanceCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
        startRecognition();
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

  const stopAttendanceCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setCameraActive(false);
      setRecognizing(false);
      if (recognitionIntervalRef.current) {
        clearInterval(recognitionIntervalRef.current);
      }
    }
  };

  const startRecognition = () => {
    setRecognizing(true);
    recognitionIntervalRef.current = setInterval(async () => {
      await performRecognition();
    }, 2000);
  };

  const performRecognition = async () => {
    if (!videoRef.current || !cameraActive || knownFaces.length === 0 || attendanceMarked) return;

    try {
      const detection = await detectFace(videoRef.current);
      
      if (detection) {
        const embedding = getFaceEmbedding(detection);
        const match = findBestMatch(embedding, knownFaces);
        
        if (match) {
          setRecognizedStudent(match.label);
          await markAttendance(match.id, match.label);
        }
      }
    } catch (error) {
      console.error('Recognition error:', error);
    }
  };

  const markAttendance = async (studentId: string, studentName: string) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const alreadyMarked = await attendanceApi.checkAttendanceExists(studentId, today);
      
      if (alreadyMarked) {
        toast({
          title: 'Already Marked',
          description: `${studentName} - Attendance already marked for today`,
        });
        setAttendanceMarked(true);
        return;
      }

      await attendanceApi.markAttendance(studentId);
      
      toast({
        title: 'Attendance Marked',
        description: `${studentName} - Present`,
      });
      
      setAttendanceMarked(true);
    } catch (error) {
      console.error('Failed to mark attendance:', error);
      toast({
        title: 'Error',
        description: 'Failed to mark attendance',
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Username can only contain letters, numbers, and underscores');
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const { error: authError } = isLogin
        ? await signIn(username, password)
        : await signUp(username, password);

      if (authError) {
        setError(authError.message);
      } else {
        if (isLogin) {
          navigate(from, { replace: true });
        } else {
          const { error: loginError } = await signIn(username, password);
          if (loginError) {
            setError('Account created! Please login.');
            setIsLogin(true);
          } else {
            navigate(from, { replace: true });
          }
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-primary rounded-full">
              <GraduationCap className="w-8 h-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </CardTitle>
          <CardDescription>
            {isLogin
              ? 'Sign in to access the AI Attendance System'
              : 'Register to get started with attendance tracking'}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <UserCircle className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10"
                  required
                  disabled={loading}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  disabled={loading}
                />
              </div>
            </div>
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10"
                    required
                    disabled={loading}
                  />
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLogin ? 'Sign In' : 'Sign Up'}
            </Button>
            
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={openLiveAttendance}
              disabled={loading}
            >
              <Camera className="mr-2 h-4 w-4" />
              Live Attendance
            </Button>

            <div className="text-sm text-center text-muted-foreground">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
                className="text-primary hover:underline font-medium"
                disabled={loading}
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </div>
            {isLogin && (
              <div className="text-sm text-center">
                <Link to="/self-register" className="text-accent hover:underline font-medium">
                  Student Self-Registration →
                </Link>
              </div>
            )}
          </CardFooter>
        </form>
      </Card>

      {/* Live Attendance Dialog */}
      <Dialog open={attendanceDialogOpen} onOpenChange={(open) => !open && closeLiveAttendance()}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Live Attendance</span>
              <Button variant="ghost" size="sm" onClick={closeLiveAttendance}>
                <X className="w-4 h-4" />
              </Button>
            </DialogTitle>
            <DialogDescription>
              Position your face in front of the camera to mark attendance
            </DialogDescription>
          </DialogHeader>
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

            {recognizing && !attendanceMarked && (
              <Alert>
                <Loader2 className="h-4 w-4 animate-spin" />
                <AlertDescription>
                  Scanning for faces... Please look at the camera
                </AlertDescription>
              </Alert>
            )}

            {recognizedStudent && !attendanceMarked && (
              <Alert>
                <Camera className="h-4 w-4" />
                <AlertDescription>
                  Recognized: <strong>{recognizedStudent}</strong>
                </AlertDescription>
              </Alert>
            )}

            {attendanceMarked && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Attendance marked successfully for <strong>{recognizedStudent}</strong>
                </AlertDescription>
              </Alert>
            )}

            <Button onClick={closeLiveAttendance} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Login
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
