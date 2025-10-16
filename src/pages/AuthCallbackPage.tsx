import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import apiClient from '../api/axios';

const AuthCallbackPage = () => {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuth = async () => {
      const searchParams = new URLSearchParams(location.search);
      const code = searchParams.get('code');

      if (code) {
        try {
          const response = await apiClient.get(`/auth/github/callback?code=${code}`);
          login(response.data.access_token);
          navigate('/dashboard');
        } catch (error) {
          console.error("Authentication failed", error);
          navigate('/');
        }
      } else {
        navigate('/');
      }
    };
    handleAuth();
  }, [location, login, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-lg">Authenticating, please wait...</p>
    </div>
  );
};

export default AuthCallbackPage;