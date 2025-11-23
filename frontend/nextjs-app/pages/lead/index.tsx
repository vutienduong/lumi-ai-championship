import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Card, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { VelocityChart } from '@/components/Charts';
import { UserMenu } from '@/components/UserMenu';
import { SkeletonDashboard } from '@/components/Skeleton';
import { useToast } from '@/contexts/ToastContext';
import apiClient from '@/utils/api-client';

function LumiLeadDashboard() {
  const [briefing, setBriefing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const userId = 'demo-user'; // TODO: Get from auth context
  const { success, error: showError } = useToast();

  useEffect(() => {
    loadBriefing();
  }, []);

  const loadBriefing = async () => {
    try {
      setLoading(true);
      const response = await apiClient.generateBriefing(userId);
      setBriefing(response.data);
      success('Briefing updated successfully');
    } catch (error) {
      console.error('Failed to load briefing:', error);
      showError('Failed to load briefing. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Lumi Lead - Engineering Dashboard</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        {/* Header */}
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
                <div className="w-8 h-8 bg-gradient-to-br from-lumi-lead to-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">L</span>
                </div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Lumi Lead
                </h1>
              </Link>
              <UserMenu />
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Link href="/lead/pr-analysis">
              <Card className="cursor-pointer" hover>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">📝</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">PR Analysis</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Review PRs</p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link href="/lead/one-on-one">
              <Card className="cursor-pointer" hover>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">👥</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">1:1 Prep</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Prepare meetings</p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link href="/lead/sprint">
              <Card className="cursor-pointer" hover>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">📊</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">Sprint Outlook</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">View metrics</p>
                  </div>
                </div>
              </Card>
            </Link>

            <Card className="cursor-pointer" hover onClick={loadBriefing}>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">🔄</span>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">Refresh</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Update briefing</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Daily Briefing */}
          <Card>
            <CardHeader
              title="Today's Briefing"
              subtitle={`Last updated: ${new Date().toLocaleTimeString()}`}
            />

            {loading ? (
              <SkeletonDashboard />
            ) : briefing ? (
              <div className="space-y-6">
                {/* Summary */}
                <div className="prose dark:prose-invert max-w-none">
                  <pre className="whitespace-pre-wrap bg-slate-50 dark:bg-slate-900 p-4 rounded-lg">
                    {briefing.summary}
                  </pre>
                </div>

                {/* Metrics */}
                {briefing.metrics && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">PRs</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {briefing.metrics.prsCount || 0}
                      </p>
                    </div>
                    <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Incidents</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {briefing.metrics.incidentsCount || 0}
                      </p>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Deployments</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {briefing.metrics.deploymentsCount || 0}
                      </p>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Total Events</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {briefing.metrics.totalEvents || 0}
                      </p>
                    </div>
                  </div>
                )}

                {/* Recent Events */}
                {briefing.events && briefing.events.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">
                      Recent Activity
                    </h3>
                    <div className="space-y-2">
                      {briefing.events.slice(0, 5).map((event: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center space-x-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                        >
                          <span className="text-2xl">
                            {event.eventType === 'pr' && '📝'}
                            {event.eventType === 'incident' && '🚨'}
                            {event.eventType === 'deployment' && '🚀'}
                            {event.eventType === 'meeting' && '👥'}
                          </span>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                              {event.eventType.toUpperCase()}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {event.payload?.title || 'Event'}
                            </p>
                          </div>
                          <span className="text-xs text-slate-500">
                            {new Date(event.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  No briefing data available yet
                </p>
                <Button onClick={loadBriefing}>Generate Briefing</Button>
              </div>
            )}
          </Card>

          {/* Activity Trend Chart */}
          {briefing && briefing.events && briefing.events.length > 0 && (
            <Card className="mt-8">
              <CardHeader
                title="Activity Trend (Last 7 Days)"
                subtitle="Events per day"
              />
              <VelocityChart
                data={[
                  { date: '12/16', events: 8 },
                  { date: '12/17', events: 12 },
                  { date: '12/18', events: 15 },
                  { date: '12/19', events: 10 },
                  { date: '12/20', events: 18 },
                  { date: '12/21', events: 14 },
                  { date: 'Today', events: briefing.metrics?.totalEvents || 0 },
                ]}
              />
            </Card>
          )}
        </main>
      </div>
    </>
  );
}

export default function LeadPage() {
  return (
    <ProtectedRoute>
      <LumiLeadDashboard />
    </ProtectedRoute>
  );
}
