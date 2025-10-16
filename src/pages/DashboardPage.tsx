import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import apiClient from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Define interfaces for our data
interface Repo {
  id: number;
  name: string;
  repo_url: string;
  status: 'pending' | 'analyzing' | 'completed' | 'failed';
  analysis: Analysis | null;
}

interface Analysis {
  language_stats: any;
  complexity_metrics: any[];
  ai_suggestions: any[];
  error_message: string | null;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const [repos, setRepos] = useState<Repo[]>([]);
  const [newRepoUrl, setNewRepoUrl] = useState('');
  const [error, setError] = useState('');
  const [selectedRepo, setSelectedRepo] = useState<Repo | null>(null);

  const fetchRepos = async () => {
    try {
      const response = await apiClient.get('/api/repositories');
      setRepos(response.data);
    } catch (err) {
      console.error("Failed to fetch repos", err);
    }
  };

  useEffect(() => {
    fetchRepos();
    // Poll for updates every 10 seconds
    const interval = setInterval(fetchRepos, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiClient.post('/api/repositories', { repo_url: newRepoUrl });
      setNewRepoUrl('');
      fetchRepos(); // Refresh list immediately
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to submit repository.");
    }
  };

  const fetchRepoDetails = async (repoId: number) => {
      try {
          const response = await apiClient.get(`/api/repositories/${repoId}`);
          setSelectedRepo(response.data);
      } catch (error) {
          console.error("Failed to fetch repo details", error);
      }
  };
  
  // Prepare data for charts
  const langData = selectedRepo?.analysis?.language_stats 
    ? Object.entries(selectedRepo.analysis.language_stats)
      .filter(([key]) => key !== 'header' && key !== 'SUM')
      .map(([lang, data]: [string, any]) => ({ name: lang, value: data.code }))
    : [];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">DevInsight Dashboard</h1>
        <div className="flex items-center">
          <span className="mr-4">Welcome, {user?.username}</span>
          <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">Logout</button>
        </div>
      </nav>

      <main className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Repo List and Form */}
        <div className="md:col-span-1 space-y-8">
          <div>
            <h2 className="text-2xl font-semibold mb-4">Submit a Repository</h2>
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow">
              <input
                type="text"
                value={newRepoUrl}
                onChange={(e) => setNewRepoUrl(e.target.value)}
                placeholder="https://github.com/user/repo"
                className="w-full p-2 border rounded mb-4"
              />
              <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">Analyze</button>
              {error && <p className="text-red-500 mt-2">{error}</p>}
            </form>
          </div>
          <div>
            <h2 className="text-2xl font-semibold mb-4">Your Repositories</h2>
            <div className="bg-white p-4 rounded-lg shadow space-y-2">
              {repos.map(repo => (
                <div key={repo.id} onClick={() => fetchRepoDetails(repo.id)} className={`p-3 rounded cursor-pointer ${selectedRepo?.id === repo.id ? 'bg-blue-100' : 'hover:bg-gray-100'}`}>
                  <p className="font-semibold">{repo.name}</p>
                  <p className="text-sm text-gray-600 capitalize">Status: {repo.status}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Analysis Details */}
        <div className="md:col-span-2 bg-white p-6 rounded-lg shadow">
          {selectedRepo ? (
            <div>
              <h2 className="text-3xl font-bold mb-2">{selectedRepo.name}</h2>
              <p className="capitalize text-lg mb-6">Status: {selectedRepo.status}</p>

              {selectedRepo.status === 'completed' && selectedRepo.analysis && (
                <div className="space-y-8">
                  {/* Language Stats */}
                  <div>
                    <h3 className="text-2xl font-semibold mb-4">Language Distribution (Lines of Code)</h3>
                     <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie data={langData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                          {langData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Complexity Metrics */}
                  <div>
                    <h3 className="text-2xl font-semibold mb-4">Most Complex Functions</h3>
                    <div className="space-y-4">
                    {selectedRepo.analysis.complexity_metrics.map((metric, index) => (
                      <div key={index} className="p-4 border rounded bg-gray-50">
                        <p className="font-mono text-lg">{metric.name} ({metric.type})</p>
                        <p className="text-sm text-gray-500">{metric.filepath}</p>
                        <p className="font-bold text-red-600">Complexity Score: {metric.complexity}</p>
                      </div>
                    ))}
                    </div>
                  </div>

                  {/* AI Suggestions */}
                  <div>
                    <h3 className="text-2xl font-semibold mb-4">AI-Powered Suggestions</h3>
                    <div className="space-y-4">
                    {selectedRepo.analysis.ai_suggestions.map((sugg, index) => (
                      <div key={index} className="p-4 border rounded bg-blue-50">
                        <h4 className="font-bold text-lg mb-2">Refactoring '{sugg.function_name}'</h4>
                        <pre className="whitespace-pre-wrap font-sans bg-gray-100 p-3 rounded">{sugg.suggestion}</pre>
                      </div>
                    ))}
                    </div>
                  </div>
                </div>
              )}

              {selectedRepo.status === 'failed' && selectedRepo.analysis?.error_message && (
                  <p className="text-red-600 bg-red-100 p-4 rounded">{selectedRepo.analysis.error_message}</p>
              )}
            </div>
          ) : (
            <p className="text-center text-gray-500 mt-16">Select a repository to view its analysis.</p>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;