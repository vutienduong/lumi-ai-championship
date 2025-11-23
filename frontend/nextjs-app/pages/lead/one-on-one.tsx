import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Card, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import apiClient from '@/utils/api-client';

export default function OneOnOnePage() {
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [selectedMember, setSelectedMember] = useState<string>('');
  const [prep, setPrep] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const userId = 'demo-user';

  useEffect(() => {
    loadTeamMembers();
  }, []);

  const loadTeamMembers = async () => {
    try {
      setLoadingMembers(true);
      const response = await apiClient.getTeamMembers(userId);
      setTeamMembers(response.data || []);
    } catch (error) {
      console.error('Failed to load team members:', error);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handlePrepare = async (memberId: string) => {
    try {
      setLoading(true);
      setSelectedMember(memberId);
      const response = await apiClient.prepareOneOnOne(userId, memberId);
      setPrep(response.data);
    } catch (error) {
      console.error('Failed to prepare 1:1:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>1:1 Preparation - Lumi Lead</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                1:1 Preparation
              </h1>
              <Link href="/lead">
                <Button variant="ghost" size="sm">
                  ← Back to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Team Members List */}
            <Card>
              <CardHeader title="Team Members" subtitle="Select a team member" />

              {loadingMembers ? (
                <div className="py-8">
                  <Loading text="Loading team..." />
                </div>
              ) : (
                <div className="space-y-2">
                  {teamMembers.map((member) => (
                    <button
                      key={member.id}
                      onClick={() => handlePrepare(member.id)}
                      disabled={loading}
                      className={`w-full p-4 rounded-lg text-left transition-all ${
                        selectedMember === member.id
                          ? 'bg-lumi-lead text-white'
                          : 'bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <p className="font-semibold">{member.name}</p>
                      <p className="text-sm opacity-80">{member.role}</p>
                    </button>
                  ))}

                  {teamMembers.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-slate-600 dark:text-slate-400 text-sm">
                        No team members found
                      </p>
                    </div>
                  )}
                </div>
              )}
            </Card>

            {/* 1:1 Preparation Details */}
            <div className="lg:col-span-2 space-y-6">
              {loading && (
                <Card>
                  <div className="py-12">
                    <Loading text="Preparing your 1:1..." />
                  </div>
                </Card>
              )}

              {!loading && !prep && (
                <Card>
                  <div className="text-center py-12">
                    <span className="text-6xl mb-4 block">👥</span>
                    <p className="text-slate-600 dark:text-slate-400">
                      Select a team member to prepare for your 1:1
                    </p>
                  </div>
                </Card>
              )}

              {!loading && prep && (
                <>
                  {/* Team Member Info */}
                  <Card>
                    <CardHeader
                      title={prep.teamMember.name}
                      subtitle={prep.teamMember.role}
                    />
                    <div className="space-y-4">
                      {/* Recent Contributions */}
                      {prep.recentContributions && prep.recentContributions.length > 0 && (
                        <div>
                          <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                            Recent Contributions
                          </h3>
                          <div className="space-y-2">
                            {prep.recentContributions.map((contribution: string, idx: number) => (
                              <div
                                key={idx}
                                className="flex items-start space-x-2 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                              >
                                <span className="text-green-500">✓</span>
                                <p className="text-sm text-slate-700 dark:text-slate-300">
                                  {contribution}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Themes */}
                  {prep.themes && (
                    <Card>
                      <CardHeader title="Performance Themes" subtitle="Key observations" />
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                            Ownership
                          </p>
                          <p className="text-slate-900 dark:text-white font-medium">
                            {prep.themes.ownership}
                          </p>
                        </div>
                        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                            Speed
                          </p>
                          <p className="text-slate-900 dark:text-white font-medium">
                            {prep.themes.speed}
                          </p>
                        </div>
                        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                            Quality
                          </p>
                          <p className="text-slate-900 dark:text-white font-medium">
                            {prep.themes.quality}
                          </p>
                        </div>
                      </div>
                    </Card>
                  )}

                  {/* Suggested Questions */}
                  {prep.suggestedQuestions && prep.suggestedQuestions.length > 0 && (
                    <Card>
                      <CardHeader
                        title="Suggested Questions"
                        subtitle="Coaching conversation starters"
                      />
                      <div className="space-y-3">
                        {prep.suggestedQuestions.map((question: string, idx: number) => (
                          <div
                            key={idx}
                            className="flex items-start space-x-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg"
                          >
                            <span className="text-lumi-lead font-bold text-lg">{idx + 1}.</span>
                            <p className="text-slate-700 dark:text-slate-300 flex-1">
                              {question}
                            </p>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}

                  {/* Concerns */}
                  {prep.concerns && prep.concerns.length > 0 && (
                    <Card>
                      <CardHeader title="Concerns" subtitle="Items to address" />
                      <div className="space-y-2">
                        {prep.concerns.map((concern: string, idx: number) => (
                          <div
                            key={idx}
                            className="flex items-start space-x-2 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg"
                          >
                            <span className="text-orange-500">⚠️</span>
                            <p className="text-sm text-slate-700 dark:text-slate-300">
                              {concern}
                            </p>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}

                  {/* Actions */}
                  <div className="flex space-x-3">
                    <Button variant="secondary" onClick={() => setPrep(null)} fullWidth>
                      Clear
                    </Button>
                    <Button onClick={() => window.print()} fullWidth>
                      Print Notes
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
