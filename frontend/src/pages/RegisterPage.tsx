import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const { addToast } = useUIStore();
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.username.trim()) errs.username = 'Username is required';
    else if (!/^[a-zA-Z0-9_.]{3,30}$/.test(form.username))
      errs.username = '3-30 chars: letters, numbers, _ and .';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'At least 6 characters';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setIsLoading(true);
    setErrors({});
    try {
      const data = await authApi.register({
        name: form.name.trim(),
        username: form.username.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      setAuth(data.user, data.accessToken, data.refreshToken);
      addToast(`Welcome to Vibe, ${data.user.name}! 🎉`, 'success');
      navigate('/home', { replace: true });
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed';
      setErrors({ general: msg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div
        className="h-40 flex flex-col items-center justify-end pb-6"
        style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
      >
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Join Vibe</h1>
        <p className="text-white/70 text-sm mt-1">Create your account</p>
      </div>

      <div className="flex-1 bg-gray-950 px-6 py-6">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-sm mx-auto">
          <Input
            label="Full name"
            value={form.name}
            onChange={set('name')}
            placeholder="Your full name"
            error={errors.name}
            autoComplete="name"
          />
          <Input
            label="Username"
            value={form.username}
            onChange={(e) => setForm((f) => ({ ...f, username: e.target.value.toLowerCase() }))}
            placeholder="choose_a_username"
            error={errors.username}
            autoCapitalize="none"
            autoComplete="username"
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={set('email')}
            placeholder="your@email.com"
            error={errors.email}
            autoComplete="email"
          />
          <div>
            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              value={form.password}
              onChange={set('password')}
              placeholder="Min. 6 characters"
              error={errors.password}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="text-xs text-gray-500 hover:text-gray-300 mt-1 ml-1"
            >
              {showPass ? 'Hide' : 'Show'} password
            </button>
          </div>

          {errors.general && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
              <p className="text-red-400 text-sm">{errors.general}</p>
            </div>
          )}

          <Button fullWidth size="lg" type="submit" isLoading={isLoading}>
            Create Account
          </Button>

          <p className="text-center text-xs text-gray-500 leading-relaxed">
            By joining you agree to our{' '}
            <span className="text-purple-400">Terms of Service</span> and{' '}
            <span className="text-purple-400">Privacy Policy</span>.
          </p>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-400 font-medium hover:text-purple-300">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};
