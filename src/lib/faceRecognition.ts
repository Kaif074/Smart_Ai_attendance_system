import * as faceapi from 'face-api.js';

let modelsLoaded = false;

// Load face-api.js models from CDN
export async function loadFaceApiModels(): Promise<void> {
  if (modelsLoaded) return;

  const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';

  try {
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
    ]);
    modelsLoaded = true;
    console.log('Face-api.js models loaded successfully');
  } catch (error) {
    console.error('Error loading face-api.js models:', error);
    throw error;
  }
}

// Detect faces in an image or video element
export async function detectFaces(input: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement) {
  if (!modelsLoaded) {
    await loadFaceApiModels();
  }

  const detections = await faceapi
    .detectAllFaces(input, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptors();

  return detections;
}

// Extract face descriptor from detection
export function extractDescriptor(detection: faceapi.WithFaceDescriptor<faceapi.WithFaceLandmarks<{ detection: faceapi.FaceDetection }>>): Float32Array {
  return detection.descriptor;
}

// Compare two face descriptors and return similarity distance
export function compareFaces(descriptor1: Float32Array | number[], descriptor2: Float32Array | number[]): number {
  const desc1 = descriptor1 instanceof Float32Array ? descriptor1 : new Float32Array(descriptor1);
  const desc2 = descriptor2 instanceof Float32Array ? descriptor2 : new Float32Array(descriptor2);
  
  return faceapi.euclideanDistance(desc1, desc2);
}

// Find best match from a list of known face embeddings
export function findBestMatch(
  faceDescriptor: Float32Array,
  knownEmbeddings: { studentId: string; embedding: number[] }[],
  threshold = 0.6
): { studentId: string; distance: number } | null {
  let bestMatch: { studentId: string; distance: number } | null = null;

  for (const known of knownEmbeddings) {
    const distance = compareFaces(faceDescriptor, known.embedding);
    
    if (distance < threshold && (!bestMatch || distance < bestMatch.distance)) {
      bestMatch = { studentId: known.studentId, distance };
    }
  }

  return bestMatch;
}

// Convert Float32Array to regular array for JSON storage
export function descriptorToArray(descriptor: Float32Array): number[] {
  return Array.from(descriptor);
}

// Convert array back to Float32Array
export function arrayToDescriptor(array: number[]): Float32Array {
  return new Float32Array(array);
}

// Draw detection boxes on canvas
export function drawDetections(
  canvas: HTMLCanvasElement,
  detections: faceapi.WithFaceDescriptor<faceapi.WithFaceLandmarks<{ detection: faceapi.FaceDetection }>>[],
  displaySize: { width: number; height: number }
) {
  const resizedDetections = faceapi.resizeResults(detections, displaySize);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    faceapi.draw.drawDetections(canvas, resizedDetections);
    faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
  }
}
