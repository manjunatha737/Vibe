import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const t = setTimeout(() => {
      navigate(isAuthenticated ? '/home' : '/onboarding', { replace: true });
    }, 1800);
    return () => clearTimeout(t);
  }, [isAuthenticated, navigate]);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)' }}
    >
      <div className="flex flex-col items-center gap-4 animate-fade-in">
        <div className="w-24 h-24 rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-2xl">
          <svg className="w-14 h-14 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
          </svg>
        </div>
        <h1 className="text-5xl font-extrabold text-white tracking-tight">Vibe</h1>
        <p className="text-white/70 text-base font-medium">Your world, your way</p>
      </div>

      <div className="absolute bottom-12 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-white/40 animate-pulse" />
        <div className="w-2 h-2 rounded-full bg-white/60 animate-pulse" style={{ animationDelay: '200ms' }} />
        <div className="w-2 h-2 rounded-full bg-white/40 animate-pulse" style={{ animationDelay: '400ms' }} />
      </div>
    </div>
  );
};
