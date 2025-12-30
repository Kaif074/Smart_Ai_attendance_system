# Deployment Guide for AI Attendance System

This guide will walk you through deploying the AI Attendance System to Vercel.

## Prerequisites

- GitHub account
- Vercel account (free tier is sufficient)
- Supabase account (free tier is sufficient)

## Step 1: Prepare Your Supabase Project

### 1.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in project details:
   - **Name**: ai-attendance-system
   - **Database Password**: (save this securely)
   - **Region**: Choose closest to your users
4. Click "Create new project"
5. Wait for project to be ready (~2 minutes)

### 1.2 Get Supabase Credentials

1. Go to **Settings** > **API**
2. Copy the following:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJhbGc...`)

### 1.3 Note Your App ID

Your app ID is: `app-8l20sg75qby9`

## Step 2: Push Code to GitHub

### 2.1 Initialize Git Repository (if not already done)

```bash
cd app-8l20sg75qby9
git init
git add .
git commit -m "Initial commit: AI Attendance System"
```

### 2.2 Create GitHub Repository

1. Go to [github.com](https://github.com)
2. Click "New repository"
3. Name: `ai-attendance-system`
4. Description: "Face recognition-based attendance system"
5. Choose **Public** or **Private**
6. **Do NOT** initialize with README (we already have one)
7. Click "Create repository"

### 2.3 Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/ai-attendance-system.git
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Vercel

### 3.1 Import Project to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New..." > "Project"
3. Click "Import" next to your GitHub repository
4. If you don't see it, click "Adjust GitHub App Permissions"

### 3.2 Configure Project

1. **Framework Preset**: Vite (should be auto-detected)
2. **Root Directory**: `./` (leave as default)
3. **Build Command**: `npm run build` (should be auto-filled)
4. **Output Directory**: `dist` (should be auto-filled)
5. **Install Command**: `npm install` (should be auto-filled)

### 3.3 Add Environment Variables

Click "Environment Variables" and add the following:

| Name | Value | Notes |
|------|-------|-------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | From Step 1.2 |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon key | From Step 1.2 |
| `VITE_APP_ID` | `app-8l20sg75qby9` | From Step 1.3 |
| `VITE_API_ENV` | `production` | Set to production |

**Important**: Make sure to add these for **Production**, **Preview**, and **Development** environments.

### 3.4 Deploy

1. Click "Deploy"
2. Wait for deployment to complete (~2-3 minutes)
3. You'll see a success screen with your deployment URL

## Step 4: Post-Deployment Setup

### 4.1 Test Your Deployment

1. Visit your Vercel deployment URL (e.g., `https://your-app.vercel.app`)
2. You should see the login page
3. Test camera permissions (click "Live Attendance")

### 4.2 Create First Admin Account

1. Click "Sign Up" on the login page
2. Enter username and password
3. This first account will automatically become the admin

### 4.3 Verify Face Recognition

1. Go to "Student Self-Registration"
2. Complete the registration process
3. Test face recognition on the dashboard

## Step 5: Custom Domain (Optional)

### 5.1 Add Custom Domain

1. In Vercel dashboard, go to your project
2. Click "Settings" > "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

### 5.2 Update HTTPS Settings

Vercel automatically provides SSL certificates for all domains.

## Troubleshooting

### Build Fails

**Error**: `Cannot find module '@/...'`
- **Solution**: Ensure `tsconfig.json` has correct path aliases

**Error**: `Environment variable not found`
- **Solution**: Double-check all environment variables are set in Vercel

### Camera Not Working

**Error**: Camera permission denied
- **Solution**: Ensure you're using HTTPS (Vercel provides this automatically)
- **Solution**: Check browser permissions

### Face Recognition Not Working

**Error**: Models not loading
- **Solution**: Ensure `/public/models/` directory is included in your Git repository
- **Solution**: Check browser console for 404 errors

### Database Connection Issues

**Error**: `Invalid Supabase URL`
- **Solution**: Verify `VITE_SUPABASE_URL` is correct
- **Solution**: Ensure URL starts with `https://`

**Error**: `Invalid API key`
- **Solution**: Verify `VITE_SUPABASE_ANON_KEY` is the **anon/public** key, not the service role key

## Updating Your Deployment

### Automatic Deployments

Vercel automatically deploys when you push to your main branch:

```bash
git add .
git commit -m "Update: description of changes"
git push origin main
```

### Manual Deployments

1. Go to Vercel dashboard
2. Click "Deployments"
3. Click "Redeploy" on any previous deployment

## Environment Variables Management

### Updating Environment Variables

1. Go to Vercel dashboard > Your project
2. Click "Settings" > "Environment Variables"
3. Edit or add variables
4. Click "Save"
5. **Important**: Redeploy for changes to take effect

### Local Development

Create a `.env` file (not committed to Git):

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_ID=app-8l20sg75qby9
VITE_API_ENV=development
```

## Monitoring and Analytics

### Vercel Analytics

1. Go to your project in Vercel
2. Click "Analytics" tab
3. View page views, performance metrics, etc.

### Supabase Monitoring

1. Go to your Supabase project
2. Click "Database" > "Logs"
3. Monitor database queries and errors

## Security Checklist

- ✅ Environment variables are set correctly
- ✅ Supabase RLS policies are enabled
- ✅ HTTPS is enabled (automatic with Vercel)
- ✅ Service role key is NOT exposed in frontend
- ✅ Face embeddings are stored securely in database

## Performance Optimization

### Vercel Edge Network

Your app is automatically deployed to Vercel's global edge network for fast loading worldwide.

### Face Recognition Models

The face recognition models (~13MB) are served from your deployment. Consider:
- Using a CDN for models (optional)
- Implementing lazy loading for models

## Support

If you encounter issues:

1. Check Vercel deployment logs
2. Check browser console for errors
3. Check Supabase logs
4. Review this deployment guide
5. Open an issue on GitHub

## Next Steps

After successful deployment:

1. ✅ Test all features (registration, attendance, admin functions)
2. ✅ Create admin account
3. ✅ Register test students
4. ✅ Test face recognition
5. ✅ Configure custom domain (optional)
6. ✅ Set up monitoring and alerts
7. ✅ Share deployment URL with users

## Useful Links

- **Vercel Documentation**: https://vercel.com/docs
- **Supabase Documentation**: https://supabase.com/docs
- **face-api.js Documentation**: https://github.com/justadudewhohacks/face-api.js

---

**Congratulations!** 🎉 Your AI Attendance System is now live on Vercel!
