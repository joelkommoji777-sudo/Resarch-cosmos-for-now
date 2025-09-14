# Research Cosmos - Full Stack Integration Guide

This guide explains how to run the complete Research Cosmos application with both frontend and backend integrated.

## 🏗️ Architecture Overview

The application consists of:
- **Frontend**: React SPA running on port 8080 (Vite dev server)
- **Backend**: Express.js API server running on port 3001
- **Integration**: Vite proxy forwards `/api/*` requests to the backend

## 🚀 Quick Start

### Option 1: Run Both Servers Together (Recommended)
```bash
npm run dev:full
```

This will start both the backend (port 3001) and frontend (port 8080) servers simultaneously.

### Option 2: Run Servers Separately

**Terminal 1 - Backend:**
```bash
cd backend
npm install
node server.js
```

**Terminal 2 - Frontend:**
```bash
npm install
npm run dev
```

## 🔧 Backend Setup

1. **Environment Variables**: Copy `backend/env.example` to `backend/.env` and configure:
   ```env
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   GEMINI_API_KEY=your_gemini_api_key
   OPENAI_API_KEY=your_openai_api_key
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   ```

2. **Database**: Ensure your Supabase database is set up with the required tables (see `backend/database/migrations/setup-tables.sql`)

## 🌐 Frontend Features

### Authentication
- **Login/Register**: Users can create accounts with email and basic info
- **Session Management**: Automatic session handling with cookies
- **Protected Routes**: Dashboard, Professors, and Profile pages require authentication

### Resume Processing
- **PDF Upload**: Users can upload PDF resumes
- **AI Extraction**: OpenAI/Gemini extracts structured data from resumes
- **Data Display**: Extracted data is shown in the Profile page

### Professor Research
- **Search Interface**: Users can search for professors by university and research field
- **AI Matching**: Gemini AI finds relevant professors based on resume data
- **Results Display**: Shows professor details, research areas, and match reasons

### Email Integration
- **Email Generation**: AI generates personalized emails for professors
- **Gmail Integration**: Sends emails via Gmail API (with mailto fallback)
- **Email Tracking**: Logs sent emails in the database

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login/registration
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user info
- `GET /api/auth/status` - Check authentication status

### Resume Processing
- `POST /api/resume/extract` - Extract data from PDF resume

### Professor Research
- `POST /api/research-professors` - Search for professors
- `GET /api/research-professors/health` - Health check

### Email Services
- `POST /api/generate-emails` - Generate personalized emails
- `POST /api/send-email` - Send email to professor
- `POST /api/emails/send` - Simplified email sending
- `GET /api/emails/config` - Get email configuration

### Health Check
- `GET /api/health` - Overall system health

## 🎯 User Flow

1. **Registration**: User creates account and uploads resume
2. **Profile Setup**: Resume data is extracted and displayed
3. **Professor Search**: User searches for professors by university/research field
4. **Email Outreach**: User can send personalized emails to professors
5. **Dashboard**: Track interactions and view metrics

## 🔍 Troubleshooting

### Backend Issues
- Check that all environment variables are set
- Ensure Supabase database is accessible
- Verify API keys are valid

### Frontend Issues
- Check that backend is running on port 3001
- Verify Vite proxy configuration in `vite.config.ts`
- Check browser console for API errors

### Integration Issues
- Ensure both servers are running
- Check that API requests are being proxied correctly
- Verify CORS settings in backend

## 📁 Key Files

### Frontend
- `client/lib/api.ts` - API service functions
- `client/lib/auth.tsx` - Authentication context
- `client/pages/` - Main application pages
- `vite.config.ts` - Vite configuration with API proxy

### Backend
- `backend/server.js` - Main Express server
- `backend/routes/` - API route handlers
- `backend/services/` - Business logic services
- `backend/middleware/` - Authentication and rate limiting

## 🚀 Production Deployment

For production deployment:
1. Build the frontend: `npm run build`
2. Deploy backend to your preferred hosting service
3. Update API URLs in frontend configuration
4. Set up proper environment variables

## 📝 Development Notes

- The frontend uses React Router for SPA navigation
- Authentication is handled via HTTP-only cookies
- API calls are made through the centralized `api.ts` service
- Error handling includes user-friendly messages and fallbacks
- The system gracefully handles missing data and API failures
