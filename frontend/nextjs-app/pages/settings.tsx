import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';
import { useToast } from '@/contexts/ToastContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';

function SettingsPage() {
  const { theme, setTheme, effectiveTheme } = useTheme();
  const { success } = useToast();
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
  });

  const handleSaveNotifications = () => {
    success('Notification preferences saved');
  };

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    success(`Theme changed to ${newTheme}`);
  };

  return (
    <>
      <Head>
        <title>Settings - Lumi AI</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        {/* Header */}
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-lumi-primary to-lumi-secondary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">⚙️</span>
                </div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Settings
                </h1>
              </div>
              <Link href="/">
                <Button variant="ghost" size="sm">
                  ← Back to Home
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Appearance Settings */}
          <Card>
            <CardHeader
              title="Appearance"
              subtitle="Customize how Lumi looks for you"
            />

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                  Theme
                </label>
                <div className="grid grid-cols-3 gap-4">
                  <button
                    onClick={() => handleThemeChange('light')}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      theme === 'light'
                        ? 'border-lumi-primary bg-blue-50 dark:bg-blue-900/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-lumi-primary/50'
                    }`}
                  >
                    <div className="text-center">
                      <span className="text-3xl block mb-2">☀️</span>
                      <span className="text-sm font-medium text-slate-900 dark:text-white">
                        Light
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={() => handleThemeChange('dark')}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      theme === 'dark'
                        ? 'border-lumi-primary bg-blue-50 dark:bg-blue-900/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-lumi-primary/50'
                    }`}
                  >
                    <div className="text-center">
                      <span className="text-3xl block mb-2">🌙</span>
                      <span className="text-sm font-medium text-slate-900 dark:text-white">
                        Dark
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={() => handleThemeChange('system')}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      theme === 'system'
                        ? 'border-lumi-primary bg-blue-50 dark:bg-blue-900/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-lumi-primary/50'
                    }`}
                  >
                    <div className="text-center">
                      <span className="text-3xl block mb-2">💻</span>
                      <span className="text-sm font-medium text-slate-900 dark:text-white">
                        System
                      </span>
                    </div>
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                  Current effective theme: <strong>{effectiveTheme}</strong>
                </p>
              </div>
            </div>
          </Card>

          {/* Notification Settings */}
          <Card className="mt-8">
            <CardHeader
              title="Notifications"
              subtitle="Manage how you receive updates from Lumi"
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">
                    Email Notifications
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Receive updates and alerts via email
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications.email}
                    onChange={(e) =>
                      setNotifications({ ...notifications, email: e.target.checked })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">
                    Push Notifications
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Receive push notifications in your browser
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications.push}
                    onChange={(e) =>
                      setNotifications({ ...notifications, push: e.target.checked })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">
                    SMS Notifications
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Receive important alerts via text message
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications.sms}
                    onChange={(e) =>
                      setNotifications({ ...notifications, sms: e.target.checked })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <Button onClick={handleSaveNotifications} fullWidth>
                Save Notification Preferences
              </Button>
            </div>
          </Card>

          {/* Privacy & Security */}
          <Card className="mt-8">
            <CardHeader
              title="Privacy & Security"
              subtitle="Manage your data and security settings"
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">
                    Two-Factor Authentication
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Add an extra layer of security
                  </p>
                </div>
                <Button variant="secondary" size="sm">
                  Enable
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">
                    Data Export
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Download all your data
                  </p>
                </div>
                <Button variant="secondary" size="sm">
                  Export
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">
                    Session Management
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Manage your active sessions
                  </p>
                </div>
                <Button variant="secondary" size="sm">
                  View Sessions
                </Button>
              </div>
            </div>
          </Card>

          {/* About */}
          <Card className="mt-8">
            <CardHeader
              title="About Lumi"
              subtitle="Version and information"
            />

            <div className="space-y-3">
              <div className="flex justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <span className="text-sm text-slate-600 dark:text-slate-400">Version</span>
                <span className="text-sm font-medium text-slate-900 dark:text-white">1.0.0</span>
              </div>
              <div className="flex justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <span className="text-sm text-slate-600 dark:text-slate-400">Build</span>
                <span className="text-sm font-medium text-slate-900 dark:text-white">2025.01.23</span>
              </div>
              <div className="flex justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <span className="text-sm text-slate-600 dark:text-slate-400">License</span>
                <span className="text-sm font-medium text-slate-900 dark:text-white">MIT</span>
              </div>
            </div>
          </Card>
        </main>
      </div>
    </>
  );
}

export default function Settings() {
  return (
    <ProtectedRoute>
      <SettingsPage />
    </ProtectedRoute>
  );
}
