# Troubleshooting Guide

## Resume Processing Issues

### Problem: "Processing resume..." takes too long or hangs

**Possible Causes:**
1. Backend server not running
2. OpenAI API key not configured
3. Large PDF file taking too long to process
4. Network connectivity issues

**Solutions:**

1. **Check Backend Status:**
   ```bash
   # Test if backend is running
   node test-backend.js
   ```

2. **Verify Environment Variables:**
   - Check `backend/.env` file exists
   - Ensure `OPENAI_API_KEY` is set
   - Verify `SUPABASE_URL` and `SUPABASE_ANON_KEY` are configured

3. **Check Console Logs:**
   - Open browser developer tools (F12)
   - Look for error messages in the Console tab
   - Check Network tab for failed API requests

4. **Try Smaller File:**
   - Use a smaller PDF file (< 2MB)
   - Ensure PDF has readable text (not scanned image)

5. **Skip Resume Option:**
   - Click "Skip Resume" button if processing takes too long
   - You can add resume later from the Profile page

### Problem: Dashboard shows "Loading your dashboard..." indefinitely

**Solutions:**
1. Check if user authentication is working
2. Verify backend API endpoints are accessible
3. Check browser console for errors
4. Try refreshing the page

### Problem: Professor search returns no results

**Solutions:**
1. Ensure Gemini API key is configured in `backend/.env`
2. Check that university and research field are entered
3. Verify backend professor research endpoint is working

### Problem: Email sending fails

**Solutions:**
1. Check Gmail API configuration in `backend/.env`
2. Verify `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set
3. Check if Gmail API is enabled in Google Cloud Console
4. Use mailto fallback if Gmail integration fails

## Quick Diagnostic Commands

```bash
# Check if backend is running
curl http://localhost:3001/health

# Test resume endpoint
curl -X POST http://localhost:3001/api/resume/extract

# Check frontend
curl http://localhost:8080
```

## Common Error Messages

- **"Failed to extract resume data"**: Check OpenAI API key and file format
- **"Authentication failed"**: Check Supabase configuration
- **"Network error"**: Ensure backend server is running on port 3001
- **"Timeout error"**: Try with a smaller PDF file

## Getting Help

1. Check browser console for detailed error messages
2. Verify all environment variables are set correctly
3. Ensure both frontend and backend servers are running
4. Check the backend logs for server-side errors
