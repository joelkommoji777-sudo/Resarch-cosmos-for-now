# Authentication Fix Guide

## The Problem
Users can't access the dashboard after onboarding because authentication is failing with 401 Unauthorized errors.

## Root Cause
The session cookies are not being properly maintained between the frontend and backend, causing authentication to fail.

## Step-by-Step Fix

### 1. Start Both Servers
```bash
# Terminal 1 - Backend
cd backend
node server.js

# Terminal 2 - Frontend  
npm run dev
```

### 2. Test Backend Connection
```bash
node test-backend-connection.js
```

This will verify:
- Backend is running on port 3001
- API endpoints are accessible
- Authentication flow works

### 3. Test the Complete Flow

1. **Open browser** to `http://localhost:8080`
2. **Go through onboarding:**
   - Fill in name, email, research interests
   - Upload a PDF resume (optional)
   - Watch browser console for detailed logs

3. **Check console logs** - you should see:
   ```
   🔐 Attempting login for: [email]
   🔐 Login response: [response data]
   ✅ User logged in successfully: [user data]
   🔑 Session token received: [token]
   ```

4. **If authentication fails:**
   - Check the Debug Panel on the dashboard
   - Click "Test Backend" to verify backend connectivity
   - Click "Test Auth" to check authentication status

### 4. Debug Steps

#### Check Backend Logs
Look for these messages in the backend console:
```
✅ Session created for user [user_id]
✅ Profile updated for user [user_id]
```

#### Check Frontend Console
Look for these messages:
```
🔄 Checking authentication status...
✅ User is authenticated: [user_data]
```

#### Check Network Tab
1. Open browser DevTools (F12)
2. Go to Network tab
3. Look for failed requests to `/api/auth/me`
4. Check if cookies are being sent

### 5. Common Issues & Solutions

#### Issue: "401 Unauthorized" on `/api/auth/me`
**Solution:** Session cookie not being set or sent
- Check if backend is running on port 3001
- Verify CORS settings in backend
- Check if cookies are enabled in browser

#### Issue: "Failed to load resource" 
**Solution:** Backend not accessible
- Run `node test-backend-connection.js`
- Check if port 3001 is blocked
- Verify backend server is running

#### Issue: "User authentication lost"
**Solution:** Session not persisting
- Check browser console for session token
- Verify cookie is being set in browser DevTools
- Try clearing browser cookies and retrying

### 6. Manual Testing

#### Test Backend Directly
```bash
# Test simple endpoint
curl http://localhost:3001/api/test

# Test login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User"}'
```

#### Test Frontend API
Open browser console and run:
```javascript
// Test backend connection
fetch('/api/test').then(r => r.json()).then(console.log)

// Test auth status
fetch('/api/auth/status').then(r => r.json()).then(console.log)
```

### 7. Expected Behavior

✅ **Successful Flow:**
1. User completes onboarding
2. Login creates session and sets cookie
3. Resume data is saved to profile
4. User is redirected to dashboard
5. Dashboard loads with user data
6. Profile page shows resume data

❌ **Failed Flow:**
1. User completes onboarding
2. Login succeeds but session is lost
3. Dashboard shows "Loading..." indefinitely
4. API calls return 401 Unauthorized

### 8. Quick Fixes

#### If Backend Won't Start:
```bash
cd backend
npm install
node server.js
```

#### If Frontend Won't Connect:
```bash
npm install
npm run dev
```

#### If Authentication Keeps Failing:
1. Clear browser cookies
2. Restart both servers
3. Try incognito mode
4. Check browser console for errors

## Success Indicators

- ✅ Backend shows "Server running on port 3001"
- ✅ Frontend shows "Local: http://localhost:8080"
- ✅ Onboarding completes without errors
- ✅ Dashboard loads with user data
- ✅ Profile page shows resume data
- ✅ Debug panel shows "Backend test: Backend is working!"
- ✅ Debug panel shows "Auth test: Authenticated"
