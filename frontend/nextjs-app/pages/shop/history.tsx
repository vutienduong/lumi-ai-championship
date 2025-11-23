import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Card, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import apiClient from '@/utils/api-client';

export default function ShoppingHistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const userId = 'demo-user';

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getShoppingHistory(userId, 20);
      setHistory(response.data || []);
    } catch (error) {
      console.error('Failed to load shopping history:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Shopping History - Lumi Shop</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Shopping History
              </h1>
              <Link href="/shop">
                <Button variant="ghost" size="sm">
                  ← Back to Shop
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <Card className="mb-8 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Your Shopping Journey
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                  Review your past searches and recommendations
                </p>
              </div>
              <Button onClick={loadHistory} variant="ghost">
                🔄 Refresh
              </Button>
            </div>
          </Card>

          {/* History List */}
          {loading ? (
            <div className="py-12">
              <Loading text="Loading your shopping history..." />
            </div>
          ) : history.length > 0 ? (
            <div className="space-y-6">
              {history.map((item, idx) => (
                <Card key={idx}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="text-2xl">🎁</span>
                        <div>
                          <h3 className="font-semibold text-slate-900 dark:text-white">
                            {item.query}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {new Date(item.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      {/* Persona Info */}
                      {item.persona && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {item.persona.age && (
                            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400 text-xs rounded">
                              Age: {item.persona.age}
                            </span>
                          )}
                          {item.persona.gender && (
                            <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-400 text-xs rounded capitalize">
                              {item.persona.gender}
                            </span>
                          )}
                          {item.persona.budget && (
                            <span className="px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400 text-xs rounded">
                              Budget: ${item.persona.budget}
                            </span>
                          )}
                          {item.persona.interests && item.persona.interests.length > 0 && (
                            item.persona.interests.map((interest: string, i: number) => (
                              <span
                                key={i}
                                className="px-2 py-1 bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-400 text-xs rounded capitalize"
                              >
                                {interest}
                              </span>
                            ))
                          )}
                        </div>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Suggestions
                      </p>
                      <p className="text-2xl font-bold text-lumi-shop">
                        {item.suggestions_count || 0}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <Link href={`/shop?query=${encodeURIComponent(item.query)}`}>
                      <Button size="sm" variant="secondary">
                        Search Again
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}

              {/* Load More */}
              {history.length >= 20 && (
                <div className="text-center">
                  <Button variant="secondary" onClick={loadHistory}>
                    Load More
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <Card>
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">🛍️</span>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  No shopping history yet
                </p>
                <Link href="/shop">
                  <Button>Start Shopping</Button>
                </Link>
              </div>
            </Card>
          )}
        </main>
      </div>
    </>
  );
}
