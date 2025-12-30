# AI Attendance System

A web-based intelligent attendance management system for colleges that uses camera-based face recognition technology to automatically mark student attendance.

## Features

### 🎯 Core Functionality
- **Real-time Face Recognition**: Automatic attendance marking when registered students appear in front of the camera
- **Dual Registration System**: 
  - Admin-managed registration with photo upload
  - Student self-registration with live camera capture
- **Attendance Tracking**: Comprehensive attendance history with filtering and export capabilities
- **Role-based Access Control**: Separate permissions for Admin and Student roles

### 👨‍💼 Admin Features
- Add, edit, and delete student records
- Upload multiple photos per student for better recognition
- View complete attendance history
- Filter attendance by date, branch, year, and section
- Export attendance data to CSV or Excel format
- Manage all system features

### 👨‍🎓 Student Features
- Self-registration with live camera capture
- Automatic face data collection (5-10 photos)
- View personal attendance records
- Cannot modify attendance data

## Technology Stack

- **Frontend**: React + TypeScript + Vite
- **UI Framework**: shadcn/ui + Tailwind CSS
- **Face Recognition**: face-api.js (browser-based)
- **Backend**: Supabase (Authentication, Database, Storage)
- **Database**: PostgreSQL with Row Level Security
- **Image Storage**: Supabase Storage with automatic compression

## Getting Started

### First Time Setup

1. **Create Admin Account**
   - The first user to register will automatically become an admin
   - Go to the login page and click "Sign Up"
   - Enter a username and password (minimum 6 characters)
   - After registration, you'll have full admin access

2. **Grant Camera Permissions**
   - The system requires camera access for face recognition
   - When prompted, click "Allow" to grant camera permissions
   - This is required for both attendance marking and self-registration

### For Admins

#### Adding Students
1. Navigate to "Manage Students" from the navigation menu
2. Click "Add Student" button
3. Fill in student details:
   - Full Name
   - Age
   - Branch (e.g., Computer Science)
   - Section (e.g., A)
   - Year (1-5)
4. Upload 1-10 clear photos of the student's face
5. Click "Register Student"

**Photo Guidelines**:
- Use clear, well-lit photos
- Face should be clearly visible
- Multiple angles improve recognition accuracy
- Images are automatically compressed if over 1MB

#### Marking Attendance
1. Go to "Live Attendance" (Dashboard)
2. Click "Start Scanning"
3. Students position themselves in front of the camera
4. System automatically recognizes and marks attendance
5. Duplicate attendance on the same day is prevented

#### Viewing Attendance History
1. Navigate to "Attendance History"
2. Use filters to narrow down records:
   - Date range
   - Branch
   - Year
   - Section
3. Click "Export CSV" or "Export Excel" to download data

### For Students

#### Self-Registration
1. Go to the login page
2. Click "Student Self-Registration"
3. Fill in account information:
   - Choose a username (letters, numbers, underscore only)
   - Create a password (minimum 6 characters)
4. Fill in personal information:
   - Full Name, Age, Branch, Section, Year
5. Click "Start Camera" and capture 5-10 photos of your face
6. Click "Complete Registration"

**Camera Capture Tips**:
- Ensure good lighting
- Look directly at the camera
- Capture from slightly different angles
- Remove glasses if possible for better accuracy

#### Checking Attendance
1. Login with your credentials
2. View today's attendance on the dashboard
3. Your attendance will be automatically marked when you appear in front of the camera

## Security Features

- **Authentication**: Username/password authentication via Supabase
- **Row Level Security**: Database policies ensure users can only access authorized data
- **Role-based Access**: Admin and Student roles with different permissions
- **Secure Storage**: Face embeddings and images stored securely in Supabase
- **Privacy**: Face data is only used for attendance purposes

## Face Recognition Details

### How It Works
1. **Model Loading**: face-api.js models are loaded from CDN on first use
2. **Face Detection**: TinyFaceDetector identifies faces in images/video
3. **Feature Extraction**: 128-dimensional face descriptors are generated
4. **Matching**: Euclidean distance comparison with stored embeddings
5. **Threshold**: Distance < 0.6 is considered a match

### Accuracy Tips
- Register with multiple photos (5-10 recommended)
- Use consistent lighting conditions
- Ensure face is clearly visible and unobstructed
- Update photos if appearance changes significantly

## Image Handling

### Automatic Compression
- Maximum file size: 1MB
- Images exceeding limit are automatically compressed
- Conversion to WebP format for optimal size
- Maximum resolution: 1920px (preserving aspect ratio)
- Quality: 0.8 with iterative degradation if needed

### Supported Formats
- JPEG
- PNG
- WebP
- GIF
- AVIF

## Database Schema

### Tables
- **profiles**: User authentication and role management
- **students**: Student information (name, age, branch, section, year)
- **face_embeddings**: Face descriptor data for recognition
- **attendance**: Attendance records with date and time

### Key Features
- Automatic admin assignment for first user
- Foreign key relationships for data integrity
- Indexes for optimized query performance
- Unique constraint prevents duplicate daily attendance

## Troubleshooting

### Camera Not Working
- Check browser permissions for camera access
- Ensure no other application is using the camera
- Try refreshing the page
- Use a supported browser (Chrome, Firefox, Edge)

### Face Not Recognized
- Ensure good lighting conditions
- Position face clearly in camera view
- Check if face data was properly registered
- Admin can re-register with new photos

### Login Issues
- Username can only contain letters, numbers, and underscores
- Password must be at least 6 characters
- First registered user automatically becomes admin

## Browser Compatibility

- ✅ Chrome/Chromium (Recommended)
- ✅ Firefox
- ✅ Edge
- ✅ Safari (with camera permissions)

## Important Notes

1. **First User is Admin**: The first person to register will have admin privileges
2. **Camera Required**: System requires camera access for face recognition
3. **One Attendance Per Day**: Students can only be marked present once per day
4. **Face Data Privacy**: All face data is stored securely and used only for attendance
5. **Image Compression**: Large images are automatically compressed to meet size limits

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Verify camera and browser permissions
3. Ensure face registration was completed successfully
4. Contact your system administrator

---

© 2025 AI Attendance System. All rights reserved.
