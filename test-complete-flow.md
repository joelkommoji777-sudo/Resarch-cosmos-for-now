# Complete Resume Data Flow Test

## Step-by-Step Testing Guide

### 1. Start the Backend Server
```bash
cd backend
node server.js
```

### 2. Start the Frontend Server
```bash
npm run dev
```

### 3. Test the Complete Flow

1. **Open the application** in your browser at `http://localhost:8080`

2. **Go through onboarding:**
   - Fill in your name, email, and research interests
   - Upload a PDF resume (or use the test PDF)
   - Watch the browser console for detailed logs

3. **Check the console logs** - you should see:
   ```
   🔄 Starting resume extraction for file: [filename]
   📄 Resume extraction result: [extracted data]
   ✅ Resume data extracted successfully
   🚀 Starting account creation process...
   👤 Creating user account...
   ✅ User account created successfully
   💾 Saving resume data to user profile...
   📄 Resume data to save: [resume data]
   ✅ Resume data saved to user profile: [update result]
   🔄 User data refreshed
   🎯 Navigating to dashboard...
   ```

4. **Go to the Profile page** and check:
   - The Debug Info section should show "Has Resume Data: Yes"
   - Experience and Education sections should show the extracted data
   - Click "Log Debug Info to Console" to see full data

### 4. Manual Backend Test

Run the test script:
```bash
node test-resume-flow.js
```

This will test the entire backend flow independently.

### 5. Debug Endpoints

You can also test these endpoints directly:

```bash
# Check backend health
curl http://localhost:3001/health

# Check specific user data (replace USER_ID)
curl http://localhost:3001/debug/user/USER_ID
```

## Expected Results

✅ **Resume extraction** should complete within 30-60 seconds
✅ **Account creation** should succeed
✅ **Resume data** should be saved to user profile
✅ **Profile page** should display extracted resume data
✅ **Debug info** should show resume data is present

## Troubleshooting

If something fails:

1. **Check browser console** for error messages
2. **Check backend logs** for server-side errors
3. **Verify environment variables** are set correctly
4. **Test backend independently** with the test script
5. **Check database** if using Supabase

## Common Issues

- **"Processing resume..." hangs**: Check OpenAI API key
- **"No resume data found"**: Check profile update API
- **Empty profile sections**: Check resume data structure
- **Authentication errors**: Check Supabase configuration
