# Authentication Flow Test

## Test Steps

### 1. Sign Up Flow
1. Navigate to `/auth`
2. Click "Sign up" if not already on signup form
3. Fill in:
   - First name: "John"
   - Last name: "Doe"
   - Email: "john.doe@example.com"
   - Password: "password123"
   - Confirm Password: "password123"
   - Research interests: "Machine Learning, AI"
4. Click "Sign Up"
5. Should redirect to onboarding flow
6. Complete onboarding (upload resume or skip)
7. Should redirect to dashboard

### 2. Sign In Flow
1. Navigate to `/auth`
2. Should be on signin form by default
3. Fill in:
   - Email: "john.doe@example.com"
   - Password: "password123"
4. Click "Sign In"
5. Should redirect to dashboard

### 3. Protected Routes
1. Try to access `/dashboard` without being signed in
2. Should redirect to `/auth`
3. After signing in, should be able to access protected routes

### 4. Session Management
1. Sign in successfully
2. Refresh the page
3. Should remain signed in (session token persisted)
4. Sign out
5. Should redirect to auth page

## Expected Results

- ✅ Users can sign up with email and password
- ✅ Users can sign in with email and password
- ✅ Password validation (minimum 6 characters)
- ✅ Password confirmation matching
- ✅ Session tokens are properly stored and managed
- ✅ Protected routes redirect unauthenticated users
- ✅ Users are redirected to dashboard after successful authentication
- ✅ Onboarding flow works after signup
- ✅ Users can access dashboard and other protected routes after authentication

## Backend Endpoints

- `POST /api/auth/signup` - Create new account
- `POST /api/auth/signin` - Sign in existing user
- `POST /api/auth/login` - Legacy login (supports both password and passwordless)
- `POST /api/auth/logout` - Sign out
- `GET /api/auth/me` - Get current user info
- `GET /api/auth/status` - Check authentication status
