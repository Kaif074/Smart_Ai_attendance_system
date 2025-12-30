# Welcome to Your Miaoda Project
Miaoda Application Link URL
    URL:https://medo.dev/projects/app-8l20sg75qby9

# AI Attendance System

A web-based intelligent attendance management system for colleges that uses camera-based face recognition technology to automatically mark student attendance.

## Features

- 🎥 **Live Face Recognition** - Real-time camera-based attendance marking
- 👤 **Student Self-Registration** - Students can register with automatic face capture (8 photos)
- 📸 **Photo Retake** - Ability to retake photos during registration
- 🔐 **Role-Based Access** - Admin and Student roles with different permissions
- 📊 **Admin Dashboard** - Manage students, view attendance history, export data
- 🧹 **Data Cleanup** - Remove orphaned user accounts
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile devices

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **UI Components**: shadcn/ui + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Edge Functions)
- **Face Recognition**: face-api.js
- **Deployment**: Vercel

## Prerequisites

- Node.js 18+ and npm/pnpm
- Supabase account
- Vercel account (for deployment)

## Local Development Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd app-8l20sg75qby9
```

### 2. Install Dependencies

```bash
npm install
# or
pnpm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Get your project URL and anon key from Settings > API
3. Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_ID=your-app-id
VITE_API_ENV=development
```

### 4. Database Setup

The database schema is automatically created through Supabase migrations. The system includes:

- **profiles** - User accounts and roles
- **students** - Student information
- **face_embeddings** - Face recognition data
- **attendance** - Attendance records

### 5. Edge Functions

The system uses Supabase Edge Functions for:
- `delete-student` - Complete student data removal
- `cleanup-orphaned-users` - Remove orphaned user accounts

These are already deployed to your Supabase project.

### 6. Face Recognition Models

Face recognition models are included in `/public/models/` directory (~13MB). These are required for face detection and recognition.

### 7. Run Development Server

```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Deployment to Vercel

### Option 1: Deploy via Vercel Dashboard

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Configure environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_ID`
   - `VITE_API_ENV=production`
6. Click "Deploy"

### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Set environment variables
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY
vercel env add VITE_APP_ID
vercel env add VITE_API_ENV

# Deploy to production
vercel --prod
```

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | `https://xxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key | `eyJhbGc...` |
| `VITE_APP_ID` | Application ID | `app-8l20sg75qby9` |
| `VITE_API_ENV` | Environment (development/production) | `production` |

## Usage

### First Time Setup

1. **Create Admin Account**
   - The first user to register becomes the admin automatically
   - Go to login page and click "Sign Up"
   - Enter username and password
   - This account will have admin privileges

### Student Self-Registration

1. Go to login page
2. Click "Student Self-Registration"
3. Follow the 3-step process:
   - **Step 1**: Enter username and password
   - **Step 2**: Enter personal information (name, age, branch, section, year)
   - **Step 3**: Allow camera access and capture 8 face photos
4. Click "Register" to complete

### Live Attendance (No Login Required)

1. Go to login page
2. Click "Live Attendance" button
3. Allow camera access
4. Position your face in front of the camera
5. System will automatically recognize and mark attendance
6. Click "Back to Login" when done

### Admin Functions

1. **Manage Students**
   - Add/Edit/Delete students
   - View all registered students
   - Cleanup orphaned user accounts

2. **Attendance History**
   - View all attendance records
   - Filter by date, student, branch
   - Export to CSV/Excel

### Student Dashboard

- View personal profile
- View attendance history
- Check attendance percentage

## Face Recognition

The system uses face-api.js for face recognition:
- **Detection**: Tiny Face Detector model
- **Landmarks**: 68-point facial landmark detection
- **Recognition**: 128-dimensional face embeddings
- **Matching**: Euclidean distance (threshold: 0.6)

## Security

- Username + password authentication
- Role-based access control (Admin/Student)
- Row Level Security (RLS) on all database tables
- Secure edge functions for sensitive operations
- Face embeddings stored securely in database

## Troubleshooting

### Camera Not Working
- Ensure browser has camera permissions
- Use HTTPS (required for camera access)
- Check if camera is being used by another application

### Face Recognition Not Working
- Ensure face-api.js models are in `/public/models/`
- Check browser console for model loading errors
- Ensure good lighting for face detection
- Face should be clearly visible and front-facing

### "User Already Registered" Error
- Use the "Cleanup Orphaned Users" button in admin dashboard
- This removes user accounts without corresponding student records

### Build Errors
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear build cache: `rm -rf dist .vite_cache`
- Ensure all environment variables are set

## Project Structure

```
app-8l20sg75qby9/
├── public/
│   └── models/              # Face recognition models
├── src/
│   ├── components/
│   │   ├── common/          # Shared components
│   │   ├── layouts/         # Layout components
│   │   └── ui/              # shadcn/ui components
│   ├── contexts/            # React contexts (Auth)
│   ├── db/                  # Database API and Supabase client
│   ├── hooks/               # Custom React hooks
│   ├── pages/               # Page components
│   ├── types/               # TypeScript types
│   ├── utils/               # Utility functions
│   ├── App.tsx              # Main app component
│   ├── index.css            # Global styles
│   └── main.tsx             # Entry point
├── supabase/
│   └── functions/           # Edge functions
├── .env.example             # Environment variables template
├── vercel.json              # Vercel configuration
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript configuration
├── tailwind.config.js       # Tailwind CSS configuration
└── vite.config.ts           # Vite configuration
```

## License

© 2025 AI Attendance System. All rights reserved.

## Support

For issues and questions, please open an issue on GitHub.

## Credits

- Face Recognition: [face-api.js](https://github.com/justadudewhohacks/face-api.js)
- UI Components: [shadcn/ui](https://ui.shadcn.com)
- Backend: [Supabase](https://supabase.com)
