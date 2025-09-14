import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

export default function SystemTest() {
  const [results, setResults] = useState<Array<{test: string, status: 'success' | 'error' | 'loading', message: string}>>([]);
  const [testing, setTesting] = useState(false);

  const addResult = (test: string, status: 'success' | 'error' | 'loading', message: string) => {
    setResults(prev => [...prev, { test, status, message }]);
  };

  const clearResults = () => {
    setResults([]);
  };

  const testBackendHealth = async () => {
    addResult('Backend Health', 'loading', 'Testing...');
    try {
      const response = await fetch('/api/health');
      if (response.ok) {
        const data = await response.json();
        addResult('Backend Health', 'success', `✅ Backend is running - Status: ${data.status}`);
      } else {
        addResult('Backend Health', 'error', `❌ Backend health check failed: ${response.status}`);
      }
    } catch (error) {
      addResult('Backend Health', 'error', `❌ Backend not accessible: ${error.message}`);
    }
  };

  const testLogin = async () => {
    addResult('Authentication', 'loading', 'Testing login...');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          name: 'Test User',
          grade: 'Senior',
          interests: ['Computer Science']
        })
      });

      if (response.ok) {
        const data = await response.json();
        addResult('Authentication', 'success', `✅ Login successful - User: ${data.user.name}`);
      } else {
        addResult('Authentication', 'error', `❌ Login failed: ${response.status}`);
      }
    } catch (error) {
      addResult('Authentication', 'error', `❌ Login error: ${error.message}`);
    }
  };

  const testProfessorResearch = async () => {
    addResult('Professor Research', 'loading', 'Testing professor search...');
    try {
      // First login to get a session token
      const loginResponse = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          name: 'Test User',
          grade: 'Senior',
          interests: ['Computer Science']
        })
      });

      if (!loginResponse.ok) {
        addResult('Professor Research', 'error', `❌ Login failed for professor test: ${loginResponse.status}`);
        return;
      }

      const loginData = await loginResponse.json();
      const sessionToken = loginData.session.token;

      // Now test professor research with authentication
      const response = await fetch('/api/research-professors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          resumeData: {
            personal_info: { name: 'Test User', email: 'test@example.com' },
            experience: [],
            education: [],
            skills: { programming_languages: ['JavaScript'] }
          },
          collegeName: 'Test University',
          researchField: 'Computer Science'
        })
      });

      if (response.ok) {
        const data = await response.json();
        addResult('Professor Research', 'success', `✅ Found ${data.data?.professors?.length || 0} professors`);
      } else {
        addResult('Professor Research', 'error', `❌ Professor research failed: ${response.status}`);
      }
    } catch (error) {
      addResult('Professor Research', 'error', `❌ Professor research error: ${error.message}`);
    }
  };

  const testResumeExtraction = async () => {
    addResult('Resume Extraction', 'loading', 'Testing resume endpoint...');
    try {
      const response = await fetch('/api/resume/extract', {
        method: 'POST',
        body: new FormData() // Empty form data to test the endpoint
      });

      if (response.status === 400) {
        addResult('Resume Extraction', 'success', '✅ Resume endpoint is working (expects file upload)');
      } else {
        addResult('Resume Extraction', 'error', `❌ Resume endpoint unexpected response: ${response.status}`);
      }
    } catch (error) {
      addResult('Resume Extraction', 'error', `❌ Resume extraction error: ${error.message}`);
    }
  };

  const testAll = async () => {
    setTesting(true);
    clearResults();
    
    addResult('System Test', 'loading', 'Starting comprehensive test...');
    
    await testBackendHealth();
    await testLogin();
    await testResumeExtraction();
    await testProfessorResearch();
    
    addResult('System Test', 'success', '🎉 All tests completed!');
    setTesting(false);
  };

  return (
    <div className="min-h-screen space-bg relative py-12">
      {/* Enhanced Cosmic Background Layers */}
      <div className="absolute inset-0 nebula-glow opacity-40"></div>
      <div className="absolute inset-0 cosmic-depth opacity-30"></div>
      <div className="absolute inset-0 nebula-band opacity-20"></div>
      <div className="absolute inset-0 cosmic-glow opacity-15"></div>
      
      <div className="container mx-auto relative z-10 max-w-4xl">
        <Card className="bg-[#001D3D]/30 backdrop-blur-sm border border-[#003566]/30">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-white text-center">
              🔍 System Verification
            </CardTitle>
            <p className="text-[#CAF0F8] text-center">
              Test all system components to ensure everything is working properly
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-4 justify-center">
              <Button 
                onClick={testAll} 
                disabled={testing}
                className="bg-[#0077B6] hover:bg-[#00B4D8] text-white"
              >
                {testing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Testing...
                  </>
                ) : (
                  'Test Everything'
                )}
              </Button>
              <Button 
                onClick={testBackendHealth} 
                disabled={testing}
                variant="outline"
                className="border-[#003566] text-[#CAF0F8] hover:bg-[#001D3D]"
              >
                Test Backend
              </Button>
              <Button 
                onClick={testLogin} 
                disabled={testing}
                variant="outline"
                className="border-[#003566] text-[#CAF0F8] hover:bg-[#001D3D]"
              >
                Test Login
              </Button>
              <Button 
                onClick={testProfessorResearch} 
                disabled={testing}
                variant="outline"
                className="border-[#003566] text-[#CAF0F8] hover:bg-[#001D3D]"
              >
                Test Research
              </Button>
              <Button 
                onClick={testResumeExtraction} 
                disabled={testing}
                variant="outline"
                className="border-[#003566] text-[#CAF0F8] hover:bg-[#001D3D]"
              >
                Test Resume
              </Button>
              <Button 
                onClick={clearResults} 
                disabled={testing}
                variant="outline"
                className="border-[#90E0EF] text-[#90E0EF] hover:bg-[#001D3D]"
              >
                Clear Results
              </Button>
            </div>

            <div className="space-y-3">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    result.status === 'success' 
                      ? 'bg-green-500/20 border-green-500/30 text-green-200'
                      : result.status === 'error'
                      ? 'bg-red-500/20 border-red-500/30 text-red-200'
                      : 'bg-blue-500/20 border-blue-500/30 text-blue-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {result.status === 'success' && <CheckCircle className="w-5 h-5 text-green-400" />}
                    {result.status === 'error' && <XCircle className="w-5 h-5 text-red-400" />}
                    {result.status === 'loading' && <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />}
                    <span className="font-semibold">{result.test}:</span>
                    <span>{result.message}</span>
                  </div>
                </div>
              ))}
            </div>

            {results.length === 0 && (
              <div className="text-center py-8 text-[#CAF0F8]">
                <p>Click "Test Everything" to verify all system components</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
