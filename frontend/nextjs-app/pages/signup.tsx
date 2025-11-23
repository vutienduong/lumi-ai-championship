import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Card } from '@/components/Card';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const { signup, loading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      await signup(email, password, name);
    } catch (err: any) {
      setError(err.message || 'Signup failed');
    }
  };

  return (
    <>
      <Head>
        <title>Sign Up - Lumi AI</title>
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
              Create your account
            </p>
          </div>

          {/* Signup Form */}
          <Card>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">
              Get Started
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="text"
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
                fullWidth
                autoComplete="name"
              />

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
                autoComplete="new-password"
                helperText="At least 6 characters"
              />

              <Input
                type="password"
                label="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                fullWidth
                autoComplete="new-password"
              />

              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                loading={loading}
                disabled={!name || !email || !password || !confirmPassword || loading}
                fullWidth
                size="lg"
              >
                Create Account
              </Button>
            </form>

            {/* Terms */}
            <p className="mt-4 text-xs text-center text-slate-600 dark:text-slate-400">
              By signing up, you agree to our Terms of Service and Privacy Policy
            </p>

            {/* Login Link */}
            <div className="mt-6 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Already have an account?{' '}
                <Link href="/login" className="text-lumi-primary hover:underline font-medium">
                  Sign in
                </Link>
              </p>
            </div>
          </Card>

          {/* What You Get */}
          <Card className="mt-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
              What you'll get:
            </h3>
            <div className="space-y-2">
              <div className="flex items-start space-x-2">
                <span className="text-green-500">✓</span>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  Access to all 3 AI personas (Lead, Care, Shop)
                </p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-green-500">✓</span>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  Ultra-fast AI processing with Cerebras
                </p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-green-500">✓</span>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  Voice-enabled emotional support
                </p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-green-500">✓</span>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  Personalized recommendations and insights
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
