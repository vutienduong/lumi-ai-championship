import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Card, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import { Modal } from '@/components/Modal';
import apiClient from '@/utils/api-client';

export default function ReflectionsPage() {
  const [reflections, setReflections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReflection, setSelectedReflection] = useState<any>(null);
  const userId = 'demo-user';

  useEffect(() => {
    loadReflections();
  }, []);

  const loadReflections = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getReflections(userId, 10);
      setReflections(response.data || []);
    } catch (error) {
      console.error('Failed to load reflections:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmotionEmoji = (emotion: string) => {
    const emojiMap: { [key: string]: string } = {
      anxious: '😰',
      sad: '😢',
      stressed: '😫',
      happy: '😊',
      calm: '😌',
      hopeful: '🌟',
      neutral: '😐',
    };
    return emojiMap[emotion?.toLowerCase()] || '💭';
  };

  const getEmotionColor = (emotion: string) => {
    const colorMap: { [key: string]: string } = {
      anxious: 'from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20',
      sad: 'from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20',
      stressed: 'from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20',
      happy: 'from-yellow-50 to-green-50 dark:from-yellow-900/20 dark:to-green-900/20',
      calm: 'from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20',
      hopeful: 'from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20',
      neutral: 'from-slate-50 to-gray-50 dark:from-slate-900/20 dark:to-gray-900/20',
    };
    return colorMap[emotion?.toLowerCase()] || colorMap.neutral;
  };

  return (
    <>
      <Head>
        <title>Reflection Cards - Lumi Care</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Reflection Cards
              </h1>
              <Link href="/care">
                <Button variant="ghost" size="sm">
                  ← Back to Care
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <Card className="mb-8 bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20">
            <div className="text-center py-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Your Reflection Journey
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                Insights and wisdom from your "Future You"
              </p>
            </div>
          </Card>

          {/* Reflections Grid */}
          {loading ? (
            <div className="py-12">
              <Loading text="Loading your reflections..." />
            </div>
          ) : reflections.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reflections.map((reflection, idx) => (
                  <div
                    key={idx}
                    className="cursor-pointer transform transition-all hover:scale-105"
                    onClick={() => setSelectedReflection(reflection)}
                  >
                    <Card padding="none" hover>
                      <div className={`h-32 bg-gradient-to-br ${getEmotionColor(reflection.emotionLabel)} flex items-center justify-center`}>
                        <span className="text-6xl">
                          {getEmotionEmoji(reflection.emotionLabel)}
                        </span>
                      </div>
                      <div className="p-6">
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                          {reflection.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                          {reflection.content}
                        </p>
                        <div className="flex items-center justify-between mt-4">
                          <span className="text-xs text-slate-500 capitalize">
                            {reflection.emotionLabel}
                          </span>
                          <span className="text-xs text-slate-500">
                            {new Date(reflection.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </Card>
                  </div>
                ))}
              </div>

              {/* Load More */}
              <div className="text-center mt-8">
                <Button variant="secondary" onClick={loadReflections}>
                  Load More
                </Button>
              </div>
            </>
          ) : (
            <Card>
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">🌸</span>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  No reflections yet
                </p>
                <Link href="/care">
                  <Button>Start a Care Session</Button>
                </Link>
              </div>
            </Card>
          )}
        </main>

        {/* Reflection Detail Modal */}
        {selectedReflection && (
          <Modal
            isOpen={!!selectedReflection}
            onClose={() => setSelectedReflection(null)}
            title={selectedReflection.title}
            size="lg"
            footer={
              <>
                <Button
                  variant="secondary"
                  onClick={() => setSelectedReflection(null)}
                >
                  Close
                </Button>
                <Button onClick={() => window.print()}>
                  Save as PDF
                </Button>
              </>
            }
          >
            <div className="space-y-6">
              {/* Emotion Badge */}
              <div className="flex items-center space-x-3">
                <span className="text-4xl">
                  {getEmotionEmoji(selectedReflection.emotionLabel)}
                </span>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Emotion
                  </p>
                  <p className="font-semibold text-slate-900 dark:text-white capitalize">
                    {selectedReflection.emotionLabel}
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className={`p-6 rounded-xl bg-gradient-to-br ${getEmotionColor(selectedReflection.emotionLabel)}`}>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {selectedReflection.content}
                </p>
              </div>

              {/* Insights */}
              {selectedReflection.insights && selectedReflection.insights.length > 0 && (
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
                    Key Insights
                  </h3>
                  <div className="space-y-2">
                    {selectedReflection.insights.map((insight: string, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-start space-x-2 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                      >
                        <span className="text-green-500">✓</span>
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          {insight}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timestamp */}
              <div className="text-center pt-4 border-t border-slate-200 dark:border-slate-700">
                <p className="text-xs text-slate-500">
                  Reflected on {new Date(selectedReflection.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </>
  );
}
