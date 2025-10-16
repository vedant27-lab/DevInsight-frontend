import React from 'react';
import apiClient from '../api/axios';

const LoginButton = () => {
  const handleLogin = async () => {
    try {
      const response = await apiClient.get('/auth/github/url');
      window.location.href = response.data.url;
    } catch (error) {
      console.error("Failed to get GitHub auth URL", error);
    }
  };

  return (
    <button
      onClick={handleLogin}
      className="bg-gray-800 text-white font-bold py-2 px-4 rounded hover:bg-gray-700 transition duration-300"
    >
      Sign in with GitHub
    </button>
  );
};

export default LoginButton;