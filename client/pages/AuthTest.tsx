import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { simpleAuth, SimpleUser } from '@/lib/simpleAuth';

export default function AuthTest() {
  const [user, setUser] = useState<SimpleUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `${timestamp}: ${message}`]);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    setLoading(true);
    addLog('Checking authentication...');
    try {
      const user = await simpleAuth.checkAuth();
      setUser(user);
      addLog(user ? `User authenticated: ${user.name}` : 'User not authenticated');
    } catch (error) {
      addLog(`Auth check failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testLogin = async () => {
    setLoading(true);
    addLog('Testing login...');
    try {
      const user = await simpleAuth.login('test@example.com', 'Test User', undefined, ['AI', 'ML']);
      setUser(user);
      addLog(`Login successful: ${user.name}`);
    } catch (error) {
      addLog(`Login failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testLogout = () => {
    simpleAuth.logout();
    setUser(null);
    addLog('Logged out');
  };

  const testBackend = async () => {
    addLog('Testing backend connection...');
    try {
      const response = await fetch('/api/test');
      const data = await response.json();
      addLog(`Backend test: ${data.message}`);
    } catch (error) {
      addLog(`Backend test failed: ${error.message}`);
    }
  };

  const testAuthEndpoint = async () => {
    addLog('Testing auth endpoint...');
    try {
      const response = await fetch('/api/auth/status');
      const data = await response.json();
      addLog(`Auth status: ${data.authenticated ? 'Authenticated' : 'Not authenticated'}`);
    } catch (error) {
      addLog(`Auth endpoint failed: ${error.message}`);
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="min-h-screen space-bg relative py-10">
      <div className="container mx-auto px-6 relative z-10">
        <h1 className="text-3xl font-bold text-white mb-8">Authentication Test</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Status */}
          <Card className="bg-[#001D3D]/30 backdrop-blur-sm border-[#003566]/30">
            <CardHeader>
              <CardTitle className="text-white">User Status</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-[#00B4D8]">Loading...</div>
              ) : user ? (
                <div className="space-y-2">
                  <div className="text-[#CAF0F8]">
                    <strong>Name:</strong> {user.name}
                  </div>
                  <div className="text-[#CAF0F8]">
                    <strong>Email:</strong> {user.email}
                  </div>
                  <div className="text-[#CAF0F8]">
                    <strong>ID:</strong> {user.id}
                  </div>
                  <div className="text-[#CAF0F8]">
                    <strong>Has Resume:</strong> {user.resume ? 'Yes' : 'No'}
                  </div>
                  <div className="text-[#00B4D8] font-semibold">
                    ✅ Authenticated
                  </div>
                </div>
              ) : (
                <div className="text-[#CAF0F8]">
                  <div className="text-[#90E0EF]">Not authenticated</div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Test Controls */}
          <Card className="bg-[#001D3D]/30 backdrop-blur-sm border-[#003566]/30">
            <CardHeader>
              <CardTitle className="text-white">Test Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={checkAuth} disabled={loading}>
                  Check Auth
                </Button>
                <Button onClick={testLogin} disabled={loading}>
                  Test Login
                </Button>
                <Button onClick={testLogout} variant="outline">
                  Logout
                </Button>
                <Button onClick={testBackend} variant="outline">
                  Test Backend
                </Button>
                <Button onClick={testAuthEndpoint} variant="outline">
                  Test Auth Endpoint
                </Button>
                <Button onClick={clearLogs} variant="ghost">
                  Clear Logs
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Logs */}
        <Card className="mt-6 bg-[#001D3D]/30 backdrop-blur-sm border-[#003566]/30">
          <CardHeader>
            <CardTitle className="text-white">Debug Logs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-60 overflow-y-auto bg-black/20 p-4 rounded text-sm font-mono">
              {logs.length === 0 ? (
                <div className="text-[#CAF0F8]">No logs yet...</div>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className="text-[#90E0EF] mb-1">
                    {log}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
