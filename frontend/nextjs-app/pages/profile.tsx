import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';

function ProfilePage() {
  const { user } = useAuth();
  const { success, error: showError } = useToast();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: '',
    company: '',
    role: user?.role || '',
  });

  const handleSave = async () => {
    try {
      // TODO: Implement actual profile update API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Simulate success
      success('Profile updated successfully');
      setEditing(false);
    } catch (err) {
      showError('Failed to update profile');
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      bio: '',
      company: '',
      role: user?.role || '',
    });
    setEditing(false);
  };

  return (
    <>
      <Head>
        <title>Profile - Lumi AI</title>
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
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Profile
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
          {/* Profile Card */}
          <Card>
            <CardHeader
              title="Profile Information"
              subtitle="Manage your personal information and preferences"
              action={
                !editing && (
                  <Button size="sm" onClick={() => setEditing(true)}>
                    Edit Profile
                  </Button>
                )
              }
            />

            <div className="space-y-6">
              {/* Avatar */}
              <div className="flex items-center space-x-6">
                <div className="w-24 h-24 bg-gradient-to-br from-lumi-primary to-lumi-secondary rounded-full flex items-center justify-center">
                  <span className="text-white text-4xl font-bold">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {user?.name || 'User'}
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400">
                    {user?.email || 'user@example.com'}
                  </p>
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  type="text"
                  label="Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={!editing}
                  fullWidth
                />

                <Input
                  type="email"
                  label="Email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={!editing}
                  fullWidth
                />

                <Input
                  type="text"
                  label="Company"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  disabled={!editing}
                  fullWidth
                />

                <Input
                  type="text"
                  label="Role"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  disabled={!editing}
                  fullWidth
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Bio
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  disabled={!editing}
                  rows={4}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-lumi-primary focus:border-transparent disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:cursor-not-allowed"
                  placeholder="Tell us about yourself..."
                />
              </div>

              {editing && (
                <div className="flex gap-4">
                  <Button onClick={handleSave} fullWidth>
                    Save Changes
                  </Button>
                  <Button variant="secondary" onClick={handleCancel} fullWidth>
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {/* Preferences */}
          <Card className="mt-8">
            <CardHeader
              title="Persona Preferences"
              subtitle="Customize your experience with each AI persona"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-12 h-12 bg-lumi-lead rounded-lg flex items-center justify-center">
                    <span className="text-2xl">💼</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Lumi Lead
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  Engineering & startup assistant
                </p>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-sm">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span className="text-slate-700 dark:text-slate-300">Daily briefings</span>
                  </label>
                  <label className="flex items-center space-x-2 text-sm">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span className="text-slate-700 dark:text-slate-300">PR notifications</span>
                  </label>
                </div>
              </div>

              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-12 h-12 bg-lumi-care rounded-lg flex items-center justify-center">
                    <span className="text-2xl">💚</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Lumi Care
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  Emotional support companion
                </p>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-sm">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span className="text-slate-700 dark:text-slate-300">Mood tracking</span>
                  </label>
                  <label className="flex items-center space-x-2 text-sm">
                    <input type="checkbox" className="rounded" />
                    <span className="text-slate-700 dark:text-slate-300">Voice sessions</span>
                  </label>
                </div>
              </div>

              <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-12 h-12 bg-lumi-shop rounded-lg flex items-center justify-center">
                    <span className="text-2xl">🛍️</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Lumi Shop
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  Smart shopping assistant
                </p>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-sm">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span className="text-slate-700 dark:text-slate-300">Price alerts</span>
                  </label>
                  <label className="flex items-center space-x-2 text-sm">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span className="text-slate-700 dark:text-slate-300">Gift reminders</span>
                  </label>
                </div>
              </div>
            </div>
          </Card>

          {/* Danger Zone */}
          <Card className="mt-8 border-red-200 dark:border-red-800">
            <CardHeader
              title="Danger Zone"
              subtitle="Irreversible actions"
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <div>
                  <h3 className="font-semibold text-red-900 dark:text-red-200">
                    Delete Account
                  </h3>
                  <p className="text-sm text-red-700 dark:text-red-300">
                    Permanently delete your account and all data
                  </p>
                </div>
                <Button variant="secondary" size="sm">
                  Delete Account
                </Button>
              </div>
            </div>
          </Card>
        </main>
      </div>
    </>
  );
}

export default function Profile() {
  return (
    <ProtectedRoute>
      <ProfilePage />
    </ProtectedRoute>
  );
}
