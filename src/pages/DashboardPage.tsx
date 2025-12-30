import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Camera, CameraOff, CheckCircle2, XCircle, Users } from 'lucide-react';
import { loadFaceApiModels, detectFaces, findBestMatch, descriptorToArray } from '@/lib/faceRecognition';
import { faceEmbeddingApi, attendanceApi, studentApi } from '@/db/api';
import type { Student, AttendanceWithStudent } from '@/types';
import { useToast } from '@/hooks/use-toast';

export default function DashboardPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [recognizedStudent, setRecognizedStudent] = useState<Student | null>(null);
  const [todayAttendance, setTodayAttendance] = useState<AttendanceWithStudent[]>([]);
  const [knownFaces, setKnownFaces] = useState<{ studentId: string; embedding: number[] }[]>([]);
  const [error, setError] = useState('');
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  // Load face recognition models on mount
  useEffect(() => {
    loadFaceApiModels()
      .then(() => setModelsLoaded(true))
      .catch((err) => {
        console.error('Failed to load face recognition models:', err);
        setError('Failed to load face recognition models');
      });
  }, []);

  // Load known face embeddings
  useEffect(() => {
    loadKnownFaces();
  }, []);

  // Load today's attendance
  useEffect(() => {
    loadTodayAttendance();
  }, []);

  const loadKnownFaces = async () => {
    try {
      const embeddings = await faceEmbeddingApi.getAllEmbeddings();
      const faces = embeddings.map((emb) => ({
        studentId: emb.student_id,
        embedding: emb.embedding,
      }));
      setKnownFaces(faces);
    } catch (err) {
      console.error('Failed to load face embeddings:', err);
    }
  };

  const loadTodayAttendance = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const attendance = await attendanceApi.getAttendanceByDate(today);
      setTodayAttendance(attendance);
    } catch (err) {
      console.error('Failed to load attendance:', err);
    }
  };

  const startCamera = async () => {
    if (!modelsLoaded) {
      setError('Face recognition models are still loading...');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsScanning(true);
        setError('');
        startFaceDetection();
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
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    setIsScanning(false);
    setRecognizedStudent(null);
  };

  const startFaceDetection = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
    }

    scanIntervalRef.current = setInterval(async () => {
      if (!videoRef.current || !canvasRef.current) return;

      try {
        const detections = await detectFaces(videoRef.current);

        if (detections.length > 0) {
          // Get the first detected face
          const detection = detections[0];
          const descriptor = descriptorToArray(detection.descriptor);

          // Find best match
          const match = findBestMatch(detection.descriptor, knownFaces, 0.6);

          if (match) {
            // Get student details
            const student = await studentApi.getStudentById(match.studentId);
            if (student) {
              setRecognizedStudent(student);

              // Check if already marked attendance today
              const today = new Date().toISOString().split('T')[0];
              const alreadyMarked = await attendanceApi.checkAttendanceExists(student.id, today);

              if (!alreadyMarked) {
                // Mark attendance
                await attendanceApi.markAttendance(student.id);
                await loadTodayAttendance();
                
                toast({
                  title: 'Attendance Marked',
                  description: `${student.full_name} - Present`,
                  variant: 'default',
                });

                // Clear recognition after 3 seconds
                setTimeout(() => setRecognizedStudent(null), 3000);
              }
            }
          } else {
            setRecognizedStudent(null);
          }
        }
      } catch (err) {
        console.error('Face detection error:', err);
      }
    }, 1000);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="container mx-auto p-4 xl:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Live Attendance</h1>
          <p className="text-muted-foreground">Real-time face recognition attendance marking</p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          <Users className="w-4 h-4 mr-2" />
          {todayAttendance.length} Present Today
        </Badge>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Camera Feed */}
        <Card>
          <CardHeader>
            <CardTitle>Camera Feed</CardTitle>
            <CardDescription>Position yourself in front of the camera</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="relative bg-muted rounded-lg overflow-hidden aspect-video">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
              
              {!isScanning && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
                  <CameraOff className="w-16 h-16 text-muted-foreground" />
                </div>
              )}
            </div>

            <div className="flex gap-2">
              {!isScanning ? (
                <Button onClick={startCamera} className="flex-1" disabled={!modelsLoaded}>
                  <Camera className="w-4 h-4 mr-2" />
                  Start Scanning
                </Button>
              ) : (
                <Button onClick={stopCamera} variant="destructive" className="flex-1">
                  <CameraOff className="w-4 h-4 mr-2" />
                  Stop Scanning
                </Button>
              )}
            </div>

            {recognizedStudent && (
              <Alert className="border-accent bg-accent/10">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                <AlertDescription className="font-medium">
                  Recognized: {recognizedStudent.full_name}
                  <br />
                  <span className="text-sm text-muted-foreground">
                    {recognizedStudent.branch} - Year {recognizedStudent.year} - Section {recognizedStudent.section}
                  </span>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Today's Attendance */}
        <Card>
          <CardHeader>
            <CardTitle>Today's Attendance</CardTitle>
            <CardDescription>
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {todayAttendance.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No attendance marked yet today
                </p>
              ) : (
                todayAttendance.map((record) => (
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
                      <Badge variant="default" className="bg-accent">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Present
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(`2000-01-01T${record.time}`).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
