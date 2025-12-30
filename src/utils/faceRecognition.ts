import * as faceapi from 'face-api.js';

let modelsLoaded = false;

export async function loadModels() {
  if (modelsLoaded) return;

  const MODEL_URL = '/models';
  
  try {
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
    ]);
    modelsLoaded = true;
    console.log('Face recognition models loaded successfully');
  } catch (error) {
    console.error('Error loading face recognition models:', error);
    throw error;
  }
}

export async function detectFace(input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement) {
  try {
    const detection = await faceapi
      .detectSingleFace(input, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor();
    
    return detection;
  } catch (error) {
    console.error('Error detecting face:', error);
    return null;
  }
}

export async function detectAllFaces(input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement) {
  try {
    const detections = await faceapi
      .detectAllFaces(input, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptors();
    
    return detections;
  } catch (error) {
    console.error('Error detecting faces:', error);
    return [];
  }
}

export function getFaceEmbedding(detection: faceapi.WithFaceDescriptor<any>): number[] {
  return Array.from(detection.descriptor);
}

export function compareFaces(embedding1: number[], embedding2: number[], threshold = 0.6): boolean {
  const distance = faceapi.euclideanDistance(embedding1, embedding2);
  return distance < threshold;
}

export function findBestMatch(
  targetEmbedding: number[],
  knownEmbeddings: Array<{ id: string; embedding: number[]; label: string }>,
  threshold = 0.6
): { id: string; label: string; distance: number } | null {
  let bestMatch: { id: string; label: string; distance: number } | null = null;
  let minDistance = threshold;

  for (const known of knownEmbeddings) {
    const distance = faceapi.euclideanDistance(targetEmbedding, known.embedding);
    if (distance < minDistance) {
      minDistance = distance;
      bestMatch = {
        id: known.id,
        label: known.label,
        distance,
      };
    }
  }

  return bestMatch;
}

export async function captureImageFromVideo(video: HTMLVideoElement): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) throw new Error('Could not get canvas context');
  
  ctx.drawImage(video, 0, 0);
  return canvas.toDataURL('image/jpeg', 0.95);
}
