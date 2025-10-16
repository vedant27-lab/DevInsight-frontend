import React from 'react';
import LoginButton from '../components/LoginButton';

const HomePage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-center p-4">
      <h1 className="text-5xl font-bold mb-4">Welcome to DevInsight</h1>
      <p className="text-xl text-gray-600 mb-8">AI-Powered Code Analytics for Your GitHub Repositories.</p>
      <LoginButton />
    </div>
  );
};

export default HomePage;