import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Card, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import { VelocityChart } from '@/components/Charts';
import apiClient from '@/utils/api-client';

export default function SprintOutlookPage() {
  const [outlook, setOutlook] = useState<any>(null);
  const [velocity, setVelocity] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadingVelocity, setLoadingVelocity] = useState(true);
  const userId = 'demo-user';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([loadSprintOutlook(), loadVelocity()]);
  };

  const loadSprintOutlook = async () => {
    try {
      setLoading(true);
      const response = await apiClient.generateSprintOutlook(userId, 14);
      setOutlook(response.data);
    } catch (error) {
      console.error('Failed to load sprint outlook:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadVelocity = async () => {
    try {
      setLoadingVelocity(true);
      const response = await apiClient.getVelocityTrend(userId, 14);
      setVelocity(response.data);
    } catch (error) {
      console.error('Failed to load velocity:', error);
    } finally {
      setLoadingVelocity(false);
    }
  };

  const getRiskColor = (risk: number) => {
    if (risk >= 0.7) return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
    if (risk >= 0.4) return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
    return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
  };

  // Transform velocity data for chart
  const chartData = velocity?.dailyCounts
    ? Object.entries(velocity.dailyCounts).map(([date, events]) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        events: events as number,
      }))
    : [];

  return (
    <>
      <Head>
        <title>Sprint Outlook - Lumi Lead</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Sprint Outlook
              </h1>
              <Link href="/lead">
                <Button variant="ghost" size="sm">
                  ← Back to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Velocity Chart */}
          <Card>
            <CardHeader
              title="Velocity Trend"
              subtitle="Last 14 days"
              action={
                <Button size="sm" variant="ghost" onClick={loadVelocity}>
                  Refresh
                </Button>
              }
            />

            {loadingVelocity ? (
              <div className="py-8">
                <Loading text="Loading velocity data..." />
              </div>
            ) : chartData.length > 0 ? (
              <div>
                <VelocityChart data={chartData} />
                {velocity && (
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Average</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {velocity.average?.toFixed(1) || 0} events/day
                      </p>
                    </div>
                    <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Trend</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {velocity.trend >= 0 ? '↑' : '↓'} {Math.abs(velocity.trend || 0).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-600 dark:text-slate-400">No velocity data available</p>
              </div>
            )}
          </Card>

          {/* Sprint Metrics */}
          {loading ? (
            <Card>
              <div className="py-12">
                <Loading text="Generating sprint outlook..." />
              </div>
            </Card>
          ) : outlook ? (
            <>
              {/* Velocity Metrics */}
              {outlook.velocity && (
                <Card>
                  <CardHeader title="Current Sprint Velocity" />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Current</p>
                      <p className="text-3xl font-bold text-slate-900 dark:text-white">
                        {outlook.velocity.current}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">events</p>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Average</p>
                      <p className="text-3xl font-bold text-slate-900 dark:text-white">
                        {outlook.velocity.average.toFixed(1)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">events</p>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Trend</p>
                      <p className={`text-3xl font-bold ${
                        outlook.velocity.trend >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {outlook.velocity.trend >= 0 ? '+' : ''}{outlook.velocity.trend.toFixed(1)}%
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">change</p>
                    </div>
                  </div>
                </Card>
              )}

              {/* Risks */}
              {outlook.risks && (
                <Card>
                  <CardHeader title="Risk Assessment" />
                  <div className="space-y-4">
                    {/* Rollover Risk */}
                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          Rollover Risk
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          Probability of incomplete work
                        </p>
                      </div>
                      <div className={`px-4 py-2 rounded-lg font-bold ${getRiskColor(outlook.risks.rolloverRisk)}`}>
                        {(outlook.risks.rolloverRisk * 100).toFixed(0)}%
                      </div>
                    </div>

                    {/* Overloaded People */}
                    {outlook.risks.overloadedPeople && outlook.risks.overloadedPeople.length > 0 && (
                      <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                        <p className="font-semibold text-slate-900 dark:text-white mb-2">
                          ⚠️ Capacity Concerns
                        </p>
                        <ul className="space-y-1">
                          {outlook.risks.overloadedPeople.map((item: string, idx: number) => (
                            <li key={idx} className="text-sm text-slate-700 dark:text-slate-300">
                              • {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Blockers */}
                    {outlook.risks.blockers && outlook.risks.blockers.length > 0 && (
                      <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                        <p className="font-semibold text-slate-900 dark:text-white mb-2">
                          🚫 Active Blockers
                        </p>
                        <ul className="space-y-1">
                          {outlook.risks.blockers.map((blocker: string, idx: number) => (
                            <li key={idx} className="text-sm text-slate-700 dark:text-slate-300">
                              • {blocker}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </Card>
              )}

              {/* Forecast */}
              {outlook.forecast && (
                <Card>
                  <CardHeader title="Sprint Forecast" />
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                          Estimated Completion
                        </p>
                        <p className="text-xl font-bold text-slate-900 dark:text-white">
                          {new Date(outlook.forecast.estimatedCompletion).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                          Confidence Level
                        </p>
                        <p className="text-xl font-bold text-slate-900 dark:text-white">
                          {(outlook.forecast.confidence * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>

                    {/* Recommendations */}
                    {outlook.forecast.recommendations && outlook.forecast.recommendations.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
                          📋 Recommendations
                        </h3>
                        <div className="space-y-2">
                          {outlook.forecast.recommendations.map((rec: string, idx: number) => (
                            <div
                              key={idx}
                              className="flex items-start space-x-2 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                            >
                              <span className="text-blue-500">→</span>
                              <p className="text-sm text-slate-700 dark:text-slate-300">
                                {rec}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              )}

              {/* Actions */}
              <div className="flex space-x-3">
                <Button variant="secondary" onClick={loadSprintOutlook} fullWidth>
                  Refresh Outlook
                </Button>
                <Button onClick={() => window.print()} fullWidth>
                  Export Report
                </Button>
              </div>
            </>
          ) : (
            <Card>
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">📊</span>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  No sprint data available
                </p>
                <Button onClick={loadSprintOutlook}>Generate Outlook</Button>
              </div>
            </Card>
          )}
        </main>
      </div>
    </>
  );
}
