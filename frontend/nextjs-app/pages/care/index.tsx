import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Card, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { TextArea } from '@/components/Input';
import { Loading } from '@/components/Loading';
import apiClient from '@/utils/api-client';

export default function LumiCareDashboard() {
  const [transcript, setTranscript] = useState('');
  const [session, setSession] = useState<any>(null);
  const [timeline, setTimeline] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingTimeline, setLoadingTimeline] = useState(true);
  const userId = 'demo-user';

  useEffect(() => {
    loadMoodTimeline();
  }, []);

  const loadMoodTimeline = async () => {
    try {
      setLoadingTimeline(true);
      const response = await apiClient.getMoodTimeline(userId, 7); // Last 7 days
      setTimeline(response.data);
    } catch (error) {
      console.error('Failed to load mood timeline:', error);
    } finally {
      setLoadingTimeline(false);
    }
  };

  const handleStartSession = async () => {
    if (!transcript.trim()) return;

    try {
      setLoading(true);
      const response = await apiClient.processCareSession(userId, transcript);
      setSession(response.data);

      // Reload mood timeline
      await loadMoodTimeline();
    } catch (error) {
      console.error('Failed to process session:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMoodEmoji = (label: string) => {
    const emojiMap: { [key: string]: string } = {
      happy: '😊',
      calm: '😌',
      hopeful: '🌟',
      anxious: '😰',
      sad: '😢',
      stressed: '😫',
      neutral: '😐',
    };
    return emojiMap[label.toLowerCase()] || '😐';
  };

  return (
    <>
      <Head>
        <title>Lumi Care - Emotional Support</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-lumi-care to-green-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">C</span>
                </div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Lumi Care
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

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Hero Section */}
          <Card className="mb-8 bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20">
            <div className="text-center py-8">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">
                Talk to Your Future Self
              </h2>
              <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                Share your thoughts and feelings. Get supportive guidance from your "Future You"
                powered by ultra-fast emotion detection.
              </p>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Session Input */}
            <Card>
              <CardHeader
                title="Start a Session"
                subtitle="Share what's on your mind"
              />

              <div className="space-y-4">
                <TextArea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="I'm feeling..."
                  rows={8}
                  fullWidth
                />

                <Button
                  onClick={handleStartSession}
                  disabled={!transcript.trim() || loading}
                  loading={loading}
                  fullWidth
                  variant="primary"
                >
                  {loading ? 'Processing...' : 'Start Session'}
                </Button>

                <div className="flex items-start space-x-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <span className="text-green-600 dark:text-green-400">💚</span>
                  <div className="text-sm text-slate-700 dark:text-slate-300">
                    <strong>Reminder:</strong> Lumi Care provides supportive guidance,
                    not medical advice. For emergencies, please contact a healthcare professional.
                  </div>
                </div>
              </div>
            </Card>

            {/* Session Response */}
            <Card>
              <CardHeader
                title="Your Future You Says..."
                subtitle="Guided reflection and support"
              />

              {loading && (
                <div className="py-12">
                  <Loading text="Processing your session with care..." />
                </div>
              )}

              {!loading && !session && (
                <div className="text-center py-12">
                  <span className="text-6xl mb-4 block">🌸</span>
                  <p className="text-slate-600 dark:text-slate-400">
                    Start a session to receive guidance
                  </p>
                </div>
              )}

              {!loading && session && (
                <div className="space-y-6">
                  {/* Emotion Label */}
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                    <div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">Detected Emotion</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white capitalize">
                        {session.emotionLabel}
                      </p>
                    </div>
                    <div className="text-4xl">
                      {getMoodEmoji(session.emotionLabel)}
                    </div>
                  </div>

                  {/* Reply */}
                  <div className="bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 p-6 rounded-lg">
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {session.reply}
                    </p>
                  </div>

                  {/* Mood Update */}
                  {session.moodUpdate && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                        Mood logged for today
                      </p>
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{getMoodEmoji(session.moodUpdate.label)}</span>
                        <p className="text-lg font-semibold text-slate-900 dark:text-white capitalize">
                          {session.moodUpdate.label} ({session.moodUpdate.score}/10)
                        </p>
                      </div>
                    </div>
                  )}

                  <Button variant="secondary" size="sm" fullWidth onClick={() => setSession(null)}>
                    Clear Session
                  </Button>
                </div>
              )}
            </Card>
          </div>

          {/* Mood Timeline */}
          <Card className="mt-8">
            <CardHeader
              title="Your Mood Timeline"
              subtitle="Last 7 days"
              action={
                <Button size="sm" variant="ghost" onClick={loadMoodTimeline}>
                  Refresh
                </Button>
              }
            />

            {loadingTimeline && (
              <div className="py-8">
                <Loading text="Loading mood timeline..." />
              </div>
            )}

            {!loadingTimeline && timeline && (
              <div className="space-y-6">
                {/* Trends Summary */}
                {timeline.trends && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Average Mood</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {timeline.trends.averageScore.toFixed(1)}/10
                      </p>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Trend</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white capitalize">
                        {timeline.trends.trend === 'improving' && '📈 '}
                        {timeline.trends.trend === 'declining' && '📉 '}
                        {timeline.trends.trend === 'stable' && '➡️ '}
                        {timeline.trends.trend}
                      </p>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Dominant Mood</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white capitalize">
                        {getMoodEmoji(timeline.trends.dominantMood)} {timeline.trends.dominantMood}
                      </p>
                    </div>
                  </div>
                )}

                {/* Recent Entries */}
                {timeline.entries && timeline.entries.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      Recent Entries
                    </h3>
                    {timeline.entries.map((entry: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{getMoodEmoji(entry.moodLabel)}</span>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white capitalize">
                              {entry.moodLabel}
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {new Date(entry.date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-lg font-semibold text-slate-900 dark:text-white">
                          {entry.moodScore}/10
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {timeline.entries && timeline.entries.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-slate-600 dark:text-slate-400">
                      No mood entries yet. Start a session to track your moods.
                    </p>
                  </div>
                )}
              </div>
            )}
          </Card>
        </main>
      </div>
    </>
  );
}
