# Quick Start Guide

Get your AI Attendance System up and running in 5 minutes!

## 🚀 Quick Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/ai-attendance-system)

## 📋 Prerequisites

- GitHub account
- Vercel account (free)
- Supabase account (free)

## ⚡ 3-Step Deployment

### Step 1: Setup Supabase (2 minutes)

1. Go to [supabase.com](https://supabase.com) → New Project
2. Copy your **Project URL** and **anon key** from Settings → API
3. Done! ✅

### Step 2: Push to GitHub (1 minute)

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/ai-attendance-system.git
git push -u origin main
```

### Step 3: Deploy to Vercel (2 minutes)

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repository
3. Add environment variables:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   VITE_APP_ID=app-8l20sg75qby9
   VITE_API_ENV=production
   ```
4. Click Deploy
5. Done! 🎉

## 🎯 First Use

1. Visit your Vercel URL
2. Click "Sign Up" to create admin account (first user = admin)
3. Test "Live Attendance" button
4. Register students via "Student Self-Registration"

## 📚 Full Documentation

- [README.md](./README.md) - Complete documentation
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Detailed deployment guide

## 🆘 Need Help?

- Check [Troubleshooting](./README.md#troubleshooting) section
- Open an issue on GitHub
- Review deployment logs in Vercel dashboard

## 🔑 Key Features

- ✅ Face recognition attendance
- ✅ Student self-registration
- ✅ Admin dashboard
- ✅ Real-time camera feed
- ✅ Attendance history & export
- ✅ Mobile responsive

---

**That's it!** Your attendance system is now live! 🚀
