# Welcome to Your Miaoda Project
Miaoda Application Link URL
    URL:https://medo.dev/projects/app-8l20sg75qby9

# Face Recognition Models

This directory should contain the face-api.js model files required for face detection and recognition.

## Required Models

Download the following model files from the face-api.js repository:
https://github.com/justadudewhohacks/face-api.js/tree/master/weights

### Files Needed:

1. **Tiny Face Detector** (for fast face detection)
   - tiny_face_detector_model-weights_manifest.json
   - tiny_face_detector_model-shard1

2. **Face Landmark 68** (for facial landmark detection)
   - face_landmark_68_model-weights_manifest.json
   - face_landmark_68_model-shard1

3. **Face Recognition** (for generating face embeddings)
   - face_recognition_model-weights_manifest.json
   - face_recognition_model-shard1
   - face_recognition_model-shard2

4. **SSD MobileNet V1** (alternative face detector)
   - ssd_mobilenetv1_model-weights_manifest.json
   - ssd_mobilenetv1_model-shard1
   - ssd_mobilenetv1_model-shard2

## How to Download

### Option 1: Manual Download
1. Visit https://github.com/justadudewhohacks/face-api.js/tree/master/weights
2. Download each file listed above
3. Place all files in this `/public/models/` directory

### Option 2: Using wget (Linux/Mac)
```bash
cd public/models

# Tiny Face Detector
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-weights_manifest.json
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-shard1

# Face Landmark 68
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-weights_manifest.json
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-shard1

# Face Recognition
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-weights_manifest.json
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-shard1
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-shard2

# SSD MobileNet V1
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-weights_manifest.json
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-shard1
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-shard2
```

### Option 3: Using curl (Windows/Mac/Linux)
```bash
cd public/models

# Tiny Face Detector
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-weights_manifest.json
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-shard1

# Face Landmark 68
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-weights_manifest.json
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-shard1

# Face Recognition
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-weights_manifest.json
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-shard1
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-shard2

# SSD MobileNet V1
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-weights_manifest.json
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-shard1
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-shard2
```

## Verification

After downloading, your `/public/models/` directory should contain at least these files:
- tiny_face_detector_model-weights_manifest.json
- tiny_face_detector_model-shard1
- face_landmark_68_model-weights_manifest.json
- face_landmark_68_model-shard1
- face_recognition_model-weights_manifest.json
- face_recognition_model-shard1
- face_recognition_model-shard2
- ssd_mobilenetv1_model-weights_manifest.json
- ssd_mobilenetv1_model-shard1
- ssd_mobilenetv1_model-shard2

## Troubleshooting

If face recognition is not working:
1. Check browser console for model loading errors
2. Verify all model files are in `/public/models/`
3. Ensure file names match exactly (case-sensitive)
4. Check that the web server can serve files from `/public/models/`
5. Try clearing browser cache and reloading

## Model Sizes

- Tiny Face Detector: ~400KB
- Face Landmark 68: ~350KB
- Face Recognition: ~6.2MB
- SSD MobileNet V1: ~5.8MB

Total: ~12.8MB
