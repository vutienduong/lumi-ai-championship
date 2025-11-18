import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Card, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { TextArea } from '@/components/Input';
import { Loading } from '@/components/Loading';
import apiClient from '@/utils/api-client';

export default function PRAnalysis() {
  const [prText, setPrText] = useState('');
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const userId = 'demo-user';

  const handleAnalyze = async () => {
    if (!prText.trim()) return;

    try {
      setLoading(true);
      const response = await apiClient.analyzePR(userId, prText);
      setAnalysis(response.data);
    } catch (error) {
      console.error('Failed to analyze PR:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 0.7) return 'text-red-600 bg-red-100 dark:bg-red-900/20';
    if (score >= 0.4) return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20';
    return 'text-green-600 bg-green-100 dark:bg-green-900/20';
  };

  const getRiskLabel = (score: number) => {
    if (score >= 0.7) return 'HIGH RISK';
    if (score >= 0.4) return 'MEDIUM RISK';
    return 'LOW RISK';
  };

  return (
    <>
      <Head>
        <title>PR Analysis - Lumi Lead</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  PR Analysis
                </h1>
              </div>
              <Link href="/lead">
                <Button variant="ghost" size="sm">
                  ← Back to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Input Section */}
            <Card>
              <CardHeader title="Pull Request Input" subtitle="Paste your PR diff or description" />

              <div className="space-y-4">
                <TextArea
                  value={prText}
                  onChange={(e) => setPrText(e.target.value)}
                  placeholder="Paste your PR diff here...&#10;&#10;Example:&#10;diff --git a/file.ts b/file.ts&#10;+ Added new feature&#10;- Removed old code"
                  rows={15}
                  fullWidth
                />

                <Button
                  onClick={handleAnalyze}
                  disabled={!prText.trim() || loading}
                  loading={loading}
                  fullWidth
                >
                  {loading ? 'Analyzing...' : 'Analyze PR'}
                </Button>

                <div className="flex items-start space-x-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <span className="text-blue-600 dark:text-blue-400">💡</span>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    <strong>Tip:</strong> Paste a git diff, PR description, or code changes.
                    The AI will analyze for potential risks and provide suggestions.
                  </p>
                </div>
              </div>
            </Card>

            {/* Results Section */}
            <Card>
              <CardHeader title="Analysis Results" subtitle="AI-powered PR review" />

              {loading && (
                <div className="py-12">
                  <Loading text="Analyzing your PR with Cerebras..." />
                </div>
              )}

              {!loading && !analysis && (
                <div className="text-center py-12">
                  <span className="text-6xl mb-4 block">🔍</span>
                  <p className="text-slate-600 dark:text-slate-400">
                    Enter a PR to get started with the analysis
                  </p>
                </div>
              )}

              {!loading && analysis && (
                <div className="space-y-6">
                  {/* Risk Score */}
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                    <div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">Risk Score</p>
                      <p className="text-3xl font-bold text-slate-900 dark:text-white">
                        {(analysis.riskScore * 100).toFixed(0)}%
                      </p>
                    </div>
                    <div className={`px-4 py-2 rounded-lg font-semibold ${getRiskColor(analysis.riskScore)}`}>
                      {getRiskLabel(analysis.riskScore)}
                    </div>
                  </div>

                  {/* Summary */}
                  {analysis.summary && (
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                        Summary
                      </h3>
                      <p className="text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-4 rounded-lg">
                        {analysis.summary}
                      </p>
                    </div>
                  )}

                  {/* Suggestions */}
                  {analysis.suggestions && analysis.suggestions.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">
                        Suggestions
                      </h3>
                      <div className="space-y-2">
                        {analysis.suggestions.map((suggestion: string, idx: number) => (
                          <div
                            key={idx}
                            className="flex items-start space-x-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                          >
                            <span className="text-orange-500 mt-0.5">⚠️</span>
                            <p className="text-sm text-slate-700 dark:text-slate-300 flex-1">
                              {suggestion}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex space-x-3">
                    <Button variant="secondary" size="sm" fullWidth onClick={() => setAnalysis(null)}>
                      Clear Results
                    </Button>
                    <Button size="sm" fullWidth onClick={handleAnalyze}>
                      Re-analyze
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </main>
      </div>
    </>
  );
}
