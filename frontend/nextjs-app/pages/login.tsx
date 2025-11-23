import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Card } from '@/components/Card';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    }
  };

  return (
    <>
      <Head>
        <title>Login - Lumi AI</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center space-x-2 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-lumi-primary to-lumi-secondary rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-2xl">✦</span>
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-lumi-primary to-lumi-secondary bg-clip-text text-transparent">
                Lumi
              </h1>
            </div>
            <p className="text-slate-600 dark:text-slate-400">
              Your AI Life & Work Companion
            </p>
          </div>

          {/* Login Form */}
          <Card>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">
              Welcome Back
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="email"
                label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                fullWidth
                autoComplete="email"
              />

              <Input
                type="password"
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                fullWidth
                autoComplete="current-password"
              />

              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                loading={loading}
                disabled={!email || !password || loading}
                fullWidth
                size="lg"
              >
                Sign In
              </Button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">
                <strong>Demo Credentials:</strong>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Email: demo@lumi.ai<br />
                Password: any password
              </p>
            </div>

            {/* Sign Up Link */}
            <div className="mt-6 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Don't have an account?{' '}
                <Link href="/signup" className="text-lumi-primary hover:underline font-medium">
                  Sign up
                </Link>
              </p>
            </div>
          </Card>

          {/* Features Preview */}
          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-white/50 dark:bg-slate-800/50 rounded-lg backdrop-blur-sm">
              <span className="text-2xl block mb-2">💼</span>
              <p className="text-xs font-medium text-slate-900 dark:text-white">Lumi Lead</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Work Assistant</p>
            </div>
            <div className="p-4 bg-white/50 dark:bg-slate-800/50 rounded-lg backdrop-blur-sm">
              <span className="text-2xl block mb-2">💚</span>
              <p className="text-xs font-medium text-slate-900 dark:text-white">Lumi Care</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Emotional Support</p>
            </div>
            <div className="p-4 bg-white/50 dark:bg-slate-800/50 rounded-lg backdrop-blur-sm">
              <span className="text-2xl block mb-2">🛍️</span>
              <p className="text-xs font-medium text-slate-900 dark:text-white">Lumi Shop</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Smart Shopping</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
