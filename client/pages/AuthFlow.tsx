import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { resumeApi, ResumeData, authApi } from "@/lib/api";

export default function AuthFlow() {
  const [mode, setMode] = useState<'signin' | 'signup' | 'onboarding'>('signin');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [researchInterests, setResearchInterests] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const auth = useAuth();

  const handleSignIn = async () => {
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await authApi.signin(email, password);
      if (response.success) {
        // Store session token
        localStorage.setItem('simpleAuth_token', response.session.token);
        // Update auth context
        await auth.checkAuth();
        // Navigate to dashboard
        navigate("/dashboard");
      } else {
        setError("Sign in failed. Please check your credentials.");
      }
    } catch (err) {
      console.error('Sign in error:', err);
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await authApi.signup(email, password, `${firstName} ${lastName}`.trim(), undefined, researchInterests ? researchInterests.split(',').map(i => i.trim()) : []);
      if (response.success) {
        // Store session token
        localStorage.setItem('simpleAuth_token', response.session.token);
        // Update auth context
        await auth.checkAuth();
        // Navigate to onboarding
        setMode('onboarding');
        setStep(1);
      } else {
        setError("Sign up failed. Please try again.");
      }
    } catch (err) {
      console.error('Sign up error:', err);
      setError(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    if (step === 2 && file) {
      // Extract resume data when moving from step 2 to 3
      setLoading(true);
      setError(null);
      console.log('🔄 Starting resume extraction for file:', file.name);
      
      // Add timeout to prevent hanging
      const timeoutId = setTimeout(() => {
        console.log('⏰ Resume processing timeout - continuing without resume data');
        setLoading(false);
        setError(null);
      }, 30000); // 30 second timeout
      
      try {
        const result = await resumeApi.extract(file);
        clearTimeout(timeoutId);
        console.log('📄 Resume extraction result:', result);
        if (result.success) {
          setResumeData(result);
          console.log('✅ Resume data extracted successfully');
        } else {
          console.error('❌ Resume extraction failed:', result);
          setError("Failed to extract resume data");
        }
      } catch (err) {
        clearTimeout(timeoutId);
        console.error('❌ Resume extraction error:', err);
        setError(err instanceof Error ? err.message : "Failed to extract resume data");
      } finally {
        setLoading(false);
      }
    }
    setStep((s) => (s === 1 ? 2 : 3));
  };

  const handleBack = () => setStep((s) => (s === 3 ? 2 : 1));

  const handleFinish = async () => {
    setLoading(true);
    setError(null);
    console.log('🚀 Starting account creation process...');
    
    try {
      const name = `${firstName} ${lastName}`.trim();
      const interests = researchInterests ? researchInterests.split(',').map(i => i.trim()) : [];
      
      console.log('👤 Creating user account...');
      // First, create the user account
      const user = await auth.login(email, name, undefined, interests);
      console.log('✅ User account created successfully:', user);
      
      // Wait a moment for the session to be properly set
      console.log('⏳ Waiting for session to be established...');
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('⏳ Session establishment wait completed');
      
      // Verify session token is still available
      const currentToken = localStorage.getItem('simpleAuth_token');
      console.log('🔑 Current session token before resume save:', currentToken ? `${currentToken.substring(0, 8)}...` : 'None');
      
      // Then, if we have resume data, save it to the user's profile
      if (resumeData) {
        console.log('💾 Saving resume data to user profile...');
        console.log('📄 Resume data to save:', JSON.stringify(resumeData, null, 2));
        try {
          const updateResult = await authApi.updateProfile({ resume: resumeData });
          console.log('✅ Resume data saved to user profile:', updateResult);
          
          // Refresh user data to get the updated profile
          await auth.checkAuth();
          console.log('🔄 User data refreshed');
        } catch (resumeError) {
          console.error('❌ Failed to save resume data:', resumeError);
          // Don't fail the entire flow if resume save fails
          console.log('⚠️ Continuing without resume data...');
        }
      } else {
        console.log('ℹ️ No resume data to save');
      }
      
      // User is authenticated, navigate to dashboard
      console.log('🎯 User is authenticated, navigating to dashboard...');
      navigate("/dashboard");
    } catch (err) {
      console.error('❌ Account creation failed:', err);
      setError(err instanceof Error ? err.message : "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen space-bg relative py-12">
      {/* Enhanced Cosmic Background Layers */}
      <div className="absolute inset-0 nebula-glow opacity-40"></div>
      <div className="absolute inset-0 cosmic-depth opacity-30"></div>
      <div className="absolute inset-0 nebula-band opacity-20"></div>
      <div className="absolute inset-0 cosmic-glow opacity-15"></div>
      
      <div className="container mx-auto relative z-10">
        <div className="mx-auto max-w-2xl rounded-md bg-[#001D3D]/30 backdrop-blur-sm border border-[#003566]/30 p-8 shadow electric-glow">
          {mode === 'signin' && (
            <>
              <h2 className="mb-4 text-2xl font-semibold text-white">Sign In</h2>
              
              {error && (
                <div className="mb-4 rounded bg-red-500/20 border border-red-500/30 p-3 text-red-200 text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleSignIn}
                    disabled={loading}
                    className="flex-1 rounded bg-[#0077B6] hover:bg-[#00B4D8] px-4 py-2 text-sm font-semibold text-white transition-colors electric-glow disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
                    {loading ? "Signing in..." : "Sign In"}
                  </button>
                </div>

                <div className="text-center">
                  <p className="text-[#CAF0F8] text-sm">
                    Don't have an account?{' '}
                    <button
                      onClick={() => setMode('signup')}
                      className="text-[#00B4D8] hover:text-[#90E0EF] underline"
                    >
                      Sign up
                    </button>
                  </p>
                </div>
              </div>
            </>
          )}

          {mode === 'signup' && (
            <>
              <h2 className="mb-4 text-2xl font-semibold text-white">Sign Up</h2>
              
              {error && (
                <div className="mb-4 rounded bg-red-500/20 border border-red-500/30 p-3 text-red-200 text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                      First name
                    </label>
                    <input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                      Last name
                    </label>
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                    Research interests (optional)
                  </label>
                  <textarea
                    value={researchInterests}
                    onChange={(e) => setResearchInterests(e.target.value)}
                    placeholder="e.g., Machine Learning, Computer Vision, Natural Language Processing"
                    className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                    rows={3}
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setMode('signin')}
                    className="rounded border border-[#003566] text-[#CAF0F8] hover:text-[#00B4D8] hover:border-[#0077B6] px-4 py-2 text-sm transition-colors"
                  >
                    Back to Sign In
                  </button>
                  <button
                    onClick={handleSignUp}
                    disabled={loading}
                    className="flex-1 rounded bg-[#0077B6] hover:bg-[#00B4D8] px-4 py-2 text-sm font-semibold text-white transition-colors electric-glow disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
                    {loading ? "Creating account..." : "Sign Up"}
                  </button>
                </div>
              </div>
            </>
          )}

          {mode === 'onboarding' && (
            <>
              <h2 className="mb-4 text-2xl font-semibold text-white">Complete Your Profile</h2>

              <div className="mb-6 flex gap-3">
                <div
                  className={`flex-1 rounded px-3 py-2 text-sm transition-colors ${step === 1 ? "bg-[#0077B6] text-white" : "bg-[#000814]/50 text-[#CAF0F8] border border-[#003566]/30"}`}
                >
                  1. Basic info
                </div>
                <div
                  className={`flex-1 rounded px-3 py-2 text-sm transition-colors ${step === 2 ? "bg-[#0077B6] text-white" : "bg-[#000814]/50 text-[#CAF0F8] border border-[#003566]/30"}`}
                >
                  2. Upload resume
                </div>
                <div
                  className={`flex-1 rounded px-3 py-2 text-sm transition-colors ${step === 3 ? "bg-[#0077B6] text-white" : "bg-[#000814]/50 text-[#CAF0F8] border border-[#003566]/30"}`}
                >
                  3. Review
                </div>
              </div>

              {step === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                        First name
                      </label>
                      <input
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                        Last name
                      </label>
                      <input
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                      Gmail
                    </label>
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                      Research interests
                    </label>
                    <textarea
                      value={researchInterests}
                      onChange={(e) => setResearchInterests(e.target.value)}
                      className="w-full rounded border border-[#003566]/50 bg-[#000814]/50 text-white placeholder-[#90E0EF] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                      rows={4}
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handleNext}
                      className="rounded bg-[#0077B6] hover:bg-[#00B4D8] px-4 py-2 text-sm font-semibold text-white transition-colors electric-glow"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-[#CAF0F8]">
                      Upload your resume (PDF preferred)
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                      className="w-full text-sm text-[#CAF0F8] file:bg-[#000814] file:border-[#003566] file:text-[#CAF0F8] file:rounded file:px-3 file:py-1 file:mr-3"
                    />
                    {file && (
                      <p className="mt-2 text-sm text-[#90E0EF]">
                        Selected: {file.name}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-between">
                    <button
                      onClick={handleBack}
                      className="rounded border border-[#003566] text-[#CAF0F8] hover:text-[#00B4D8] hover:border-[#0077B6] px-4 py-2 text-sm transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleNext}
                      className="rounded bg-[#0077B6] hover:bg-[#00B4D8] px-4 py-2 text-sm font-semibold text-white transition-colors electric-glow"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Review your profile</h3>
                  
                  {error && (
                    <div className="rounded bg-red-500/20 border border-red-500/30 p-3 text-red-200 text-sm">
                      {error}
                    </div>
                  )}

                  {loading ? (
                    <div className="text-center py-8">
                      <div className="text-[#00B4D8] mb-2">Processing resume...</div>
                      <div className="text-sm text-[#CAF0F8]">This may take a few moments</div>
                      <div className="mt-4">
                        <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-[#00B4D8]"></div>
                      </div>
                      <div className="mt-4 text-xs text-[#90E0EF] mb-4">
                        If this takes too long, you can skip and add your resume later
                      </div>
                      <button
                        onClick={() => {
                          setLoading(false);
                          setError(null);
                          console.log('⏭️ User skipped resume processing');
                        }}
                        className="text-sm text-[#00B4D8] hover:text-[#90E0EF] underline"
                      >
                        Skip Resume Processing
                      </button>
                    </div>
                  ) : resumeData ? (
                    <div className="space-y-3 text-[#CAF0F8]">
                      <div>
                        <strong className="text-[#00B4D8]">Name:</strong> <span className="text-white">{resumeData.personal_info.name || `${firstName} ${lastName}`.trim() || "(No name)"}</span>
                      </div>
                      <div>
                        <strong className="text-[#00B4D8]">Email:</strong> <span className="text-white">{resumeData.personal_info.email || email || "(No email)"}</span>
                      </div>
                      {resumeData.experience && resumeData.experience.length > 0 && (
                        <div>
                          <strong className="text-[#00B4D8]">Experience:</strong>
                          <ul className="ml-4 list-disc text-white">
                            {resumeData.experience.slice(0, 3).map((exp, i) => (
                              <li key={i}>
                                {exp.title} — {exp.company} ({exp.start_date} - {exp.end_date})
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {resumeData.education && resumeData.education.length > 0 && (
                        <div>
                          <strong className="text-[#00B4D8]">Education:</strong>
                          <ul className="ml-4 list-disc text-white">
                            {resumeData.education.slice(0, 2).map((edu, i) => (
                              <li key={i}>
                                {edu.degree} — {edu.school} ({edu.start_date} - {edu.end_date})
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {resumeData.skills && (
                        <div>
                          <strong className="text-[#00B4D8]">Skills:</strong> 
                          <div className="text-white mt-1">
                            {Object.values(resumeData.skills).flat().slice(0, 10).join(", ")}
                            {Object.values(resumeData.skills).flat().length > 10 && "..."}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-[#CAF0F8]">
                      No resume uploaded — we'll use the information you provided.
                    </p>
                  )}

                  <div className="flex justify-between">
                    <button
                      onClick={handleBack}
                      disabled={loading}
                      className="rounded border border-[#003566] text-[#CAF0F8] hover:text-[#00B4D8] hover:border-[#0077B6] px-4 py-2 text-sm transition-colors disabled:opacity-50"
                    >
                      Back
                    </button>
                    <div className="flex gap-2">
                      {loading && (
                        <button
                          onClick={() => {
                            setLoading(false);
                            setError(null);
                            setResumeData(null);
                          }}
                          className="rounded border border-[#90E0EF] text-[#90E0EF] hover:text-[#00B4D8] hover:border-[#00B4D8] px-4 py-2 text-sm transition-colors"
                        >
                          Skip Resume
                        </button>
                      )}
                      <button
                        onClick={handleFinish}
                        disabled={loading}
                        className="rounded bg-[#00B4D8] hover:bg-[#90E0EF] px-4 py-2 text-sm font-semibold text-white transition-colors cyan-glow disabled:opacity-50 flex items-center gap-2"
                      >
                        {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
                        {loading ? "Creating account and saving resume..." : "Finish and go to dashboard"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
