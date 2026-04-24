import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const { addToast } = useUIStore();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) return;
    setIsLoading(true);
    setError('');
    try {
      const data = await authApi.login(identifier.trim(), password);
      setAuth(data.user, data.accessToken, data.refreshToken);
      addToast(`Welcome back, ${data.user.name}! 👋`, 'success');
      navigate('/home', { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div
        className="h-48 flex flex-col items-center justify-end pb-8"
        style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
      >
        <h1 className="text-4xl font-extrabold text-white tracking-tight">Vibe</h1>
        <p className="text-white/70 text-sm mt-1">Welcome back 👋</p>
      </div>

      <div className="flex-1 bg-gray-950 px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-sm mx-auto">
          <Input
            label="Email, username, or phone"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Enter your email or username"
            autoCapitalize="none"
            autoComplete="username"
          />
          <div>
            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="text-xs text-gray-500 hover:text-gray-300 mt-1 ml-1"
            >
              {showPass ? 'Hide' : 'Show'} password
            </button>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <Button fullWidth size="lg" type="submit" isLoading={isLoading} className="mt-2">
            Log In
          </Button>

          <p className="text-center text-sm text-gray-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-purple-400 font-medium hover:text-purple-300">
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};
