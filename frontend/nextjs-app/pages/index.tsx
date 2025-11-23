import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';

type Persona = 'lead' | 'care' | 'shop';

function HomePage() {
  const [activePersona, setActivePersona] = useState<Persona>('lead');
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <>
      <Head>
        <title>Lumi - AI Life & Work Companion</title>
        <meta name="description" content="Your AI companion for work, life, and shopping" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        {/* Header */}
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-lumi-primary to-lumi-secondary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">✦</span>
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-lumi-primary to-lumi-secondary bg-clip-text text-transparent">
                  Lumi
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  Welcome, {user?.name}
                </span>
                <button
                  onClick={logout}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-lumi-primary transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Persona Switcher */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Choose Your Mode
              </h2>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setActivePersona('lead')}
                className={`flex-1 p-6 rounded-lg border-2 transition-all ${
                  activePersona === 'lead'
                    ? 'border-lumi-lead bg-blue-50 dark:bg-blue-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-lumi-lead/50'
                }`}
              >
                <div className="flex items-center justify-center mb-2">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    activePersona === 'lead' ? 'bg-lumi-lead' : 'bg-slate-200 dark:bg-slate-700'
                  }`}>
                    <span className="text-2xl">{activePersona === 'lead' ? '●' : '○'}</span>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
                  Lumi Lead
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Engineering & Startup Assistant
                </p>
              </button>

              <button
                onClick={() => setActivePersona('care')}
                className={`flex-1 p-6 rounded-lg border-2 transition-all ${
                  activePersona === 'care'
                    ? 'border-lumi-care bg-green-50 dark:bg-green-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-lumi-care/50'
                }`}
              >
                <div className="flex items-center justify-center mb-2">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    activePersona === 'care' ? 'bg-lumi-care' : 'bg-slate-200 dark:bg-slate-700'
                  }`}>
                    <span className="text-2xl">{activePersona === 'care' ? '●' : '○'}</span>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
                  Lumi Care
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Voice & Emotional Support
                </p>
              </button>

              <button
                onClick={() => setActivePersona('shop')}
                className={`flex-1 p-6 rounded-lg border-2 transition-all ${
                  activePersona === 'shop'
                    ? 'border-lumi-shop bg-orange-50 dark:bg-orange-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-lumi-shop/50'
                }`}
              >
                <div className="flex items-center justify-center mb-2">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    activePersona === 'shop' ? 'bg-lumi-shop' : 'bg-slate-200 dark:bg-slate-700'
                  }`}>
                    <span className="text-2xl">{activePersona === 'shop' ? '●' : '○'}</span>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
                  Lumi Shop
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Smart Shopping Assistant
                </p>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activePersona === 'lead' && (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                Lumi Lead – Today's Briefing
              </h2>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-slate-700 dark:text-slate-300">• 3 PRs merged, 1 open with high risk</p>
                </div>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-slate-700 dark:text-slate-300">• Incident: Staging outage resolved in 2h</p>
                </div>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-slate-700 dark:text-slate-300">• Sprint: Velocity trending ↑ 12% last 7 days</p>
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => router.push('/lead')}
                  className="px-4 py-2 bg-lumi-lead text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => router.push('/lead/one-on-one')}
                  className="px-4 py-2 bg-lumi-lead text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Prepare 1:1s
                </button>
                <button
                  onClick={() => router.push('/lead/sprint')}
                  className="px-4 py-2 bg-lumi-lead text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Sprint Outlook
                </button>
              </div>
            </div>
          )}

          {activePersona === 'care' && (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                Lumi Care – Talk to Your Future Self
              </h2>
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-lumi-care rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-4xl text-white">🎤</span>
                </div>
                <p className="text-lg text-slate-700 dark:text-slate-300 mb-6">
                  How are you feeling today?
                </p>
                <div className="flex gap-4 justify-center">
                  <button
                    onClick={() => router.push('/care')}
                    className="px-6 py-3 bg-lumi-care text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
                  >
                    Start Session
                  </button>
                  <button
                    onClick={() => router.push('/care/reflections')}
                    className="px-6 py-3 bg-lumi-care text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
                  >
                    View Reflections
                  </button>
                </div>
              </div>
            </div>
          )}

          {activePersona === 'shop' && (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                Lumi Shop – Smart Gift & Outfit Finder
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    What do you want to find today?
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Gift for my wife, 30, loves books & coffee, budget $80"
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-lumi-shop focus:border-transparent"
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => router.push('/shop')}
                    className="flex-1 px-6 py-3 bg-lumi-shop text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
                  >
                    Find Gifts & Outfits
                  </button>
                  <button
                    onClick={() => router.push('/shop/history')}
                    className="flex-1 px-6 py-3 bg-lumi-shop text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
                  >
                    Shopping History
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}

export default function Home() {
  return (
    <ProtectedRoute>
      <HomePage />
    </ProtectedRoute>
  );
}
