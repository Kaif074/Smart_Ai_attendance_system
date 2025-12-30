import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Camera, CameraOff, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { loadModels, detectFace, getFaceEmbedding, findBestMatch } from '@/utils/faceRecognition';
import { faceEmbeddingApi, attendanceApi } from '@/db/api';
import { useToast } from '@/hooks/use-toast';
import type { FaceEmbedding } from '@/types';

export default function DashboardPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [recognizing, setRecognizing] = useState(false);
  const [knownFaces, setKnownFaces] = useState<Array<{ id: string; embedding: number[]; label: string }>>([]);
  const [lastRecognized, setLastRecognized] = useState<string | null>(null);
  const [todayAttendance, setTodayAttendance] = useState<any[]>([]);
  const { toast } = useToast();
  const recognitionIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    initializeSystem();
    return () => {
      stopCamera();
      if (recognitionIntervalRef.current) {
        clearInterval(recognitionIntervalRef.current);
      }
    };
  }, []);

  const initializeSystem = async () => {
    try {
      await loadModels();
      await loadKnownFaces();
      await loadTodayAttendance();
      setLoading(false);
    } catch (error) {
      console.error('Failed to initialize system:', error);
      toast({
        title: 'Error',
        description: 'Failed to load face recognition models',
        variant: 'destructive',
      });
      setLoading(false);
    }
  };

  const loadKnownFaces = async () => {
    try {
      const embeddings = await faceEmbeddingApi.getAllEmbeddings();
      const faces = await Promise.all(
        embeddings.map(async (emb: FaceEmbedding) => {
          const student = await fetch(`/api/students/${emb.student_id}`).then(r => r.json());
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

  const loadTodayAttendance = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const attendance = await attendanceApi.getAttendanceByDate(today);
      setTodayAttendance(attendance);
    } catch (error) {
      console.error('Failed to load today attendance:', error);
    }
  };

  const startCamera = async () => {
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

  const stopCamera = () => {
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
    if (!videoRef.current || !cameraActive || knownFaces.length === 0) return;

    try {
      const detection = await detectFace(videoRef.current);
      
      if (detection) {
        const embedding = getFaceEmbedding(detection);
        const match = findBestMatch(embedding, knownFaces);
        
        if (match) {
          setLastRecognized(match.label);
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
        return;
      }

      await attendanceApi.markAttendance(studentId);
      
      toast({
        title: 'Attendance Marked',
        description: `${studentName} - Present`,
      });
      
      await loadTodayAttendance();
    } catch (error) {
      console.error('Failed to mark attendance:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 xl:p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Live Attendance</h1>
        <p className="text-muted-foreground">Automatic face recognition attendance system</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5" />
              Camera Feed
            </CardTitle>
            <CardDescription>
              {cameraActive ? 'Scanning for faces...' : 'Start camera to begin attendance'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative bg-muted rounded-lg overflow-hidden aspect-video">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />
              {!cameraActive && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <CameraOff className="w-16 h-16 text-muted-foreground" />
                </div>
              )}
            </div>

            {lastRecognized && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Recognized: <strong>{lastRecognized}</strong>
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              {!cameraActive ? (
                <Button onClick={startCamera} className="w-full">
                  <Camera className="w-4 h-4 mr-2" />
                  Start Camera
                </Button>
              ) : (
                <Button onClick={stopCamera} variant="destructive" className="w-full">
                  <CameraOff className="w-4 h-4 mr-2" />
                  Stop Camera
                </Button>
              )}
            </div>

            {recognizing && (
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                Recognizing faces...
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today's Attendance</CardTitle>
            <CardDescription>
              {todayAttendance.length} student{todayAttendance.length !== 1 ? 's' : ''} present
            </CardDescription>
          </CardHeader>
          <CardContent>
            {todayAttendance.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No attendance marked yet
              </p>
            ) : (
              <div className="space-y-2">
                {todayAttendance.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-3 bg-muted rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{record.student.full_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {record.student.branch} - Year {record.student.year}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant="default">Present</Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(`2000-01-01T${record.time}`).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
