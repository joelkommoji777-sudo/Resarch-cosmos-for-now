import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DebugPanelProps {
  onTestBackend: () => void;
  onTestAuth: () => void;
  onClearAuth: () => void;
}

export function DebugPanel({ onTestBackend, onTestAuth, onClearAuth }: DebugPanelProps) {
  const [testResults, setTestResults] = useState<string[]>([]);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testBackendConnection = async () => {
    addResult('Testing backend connection...');
    try {
      const response = await fetch('/api/test');
      const data = await response.json();
      addResult(`Backend test: ${data.message}`);
    } catch (error) {
      addResult(`Backend test failed: ${error.message}`);
    }
  };

  const testAuthStatus = async () => {
    addResult('Testing auth status...');
    try {
      const response = await fetch('/api/auth/status');
      const data = await response.json();
      addResult(`Auth status: ${data.authenticated ? 'Authenticated' : 'Not authenticated'}`);
    } catch (error) {
      addResult(`Auth test failed: ${error.message}`);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <Card className="bg-[#001D3D]/30 backdrop-blur-sm border-[#003566]/30">
      <CardHeader>
        <CardTitle className="text-white">Debug Panel</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={testBackendConnection} size="sm">
            Test Backend
          </Button>
          <Button onClick={testAuthStatus} size="sm">
            Test Auth
          </Button>
          <Button onClick={onTestBackend} size="sm" variant="outline">
            Test Backend (Custom)
          </Button>
          <Button onClick={onTestAuth} size="sm" variant="outline">
            Test Auth (Custom)
          </Button>
          <Button onClick={onClearAuth} size="sm" variant="destructive">
            Clear Auth
          </Button>
          <Button onClick={clearResults} size="sm" variant="ghost">
            Clear Logs
          </Button>
        </div>
        
        <div className="max-h-40 overflow-y-auto bg-black/20 p-2 rounded text-xs">
          {testResults.length === 0 ? (
            <div className="text-[#CAF0F8]">No test results yet...</div>
          ) : (
            testResults.map((result, index) => (
              <div key={index} className="text-[#90E0EF] font-mono">
                {result}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
