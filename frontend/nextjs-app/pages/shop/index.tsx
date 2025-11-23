import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Card, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { UserMenu } from '@/components/UserMenu';
import { SkeletonCard } from '@/components/Skeleton';
import { useToast } from '@/contexts/ToastContext';
import apiClient from '@/utils/api-client';

function LumiShopDashboard() {
  const [query, setQuery] = useState('');
  const [recommendations, setRecommendations] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'gifts' | 'outfits' | 'prices'>('gifts');
  const userId = 'demo-user';
  const { success, error: showError } = useToast();

  // Gift Finder
  const handleFindGifts = async () => {
    if (!query.trim()) return;

    try {
      setLoading(true);
      const response = await apiClient.findGifts(userId, query);
      setRecommendations(response.data);
      success(`Found ${response.data.suggestions?.length || 0} gift recommendations`);
    } catch (error) {
      console.error('Failed to find gifts:', error);
      showError('Failed to find gifts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Outfit Builder States
  const [occasion, setOccasion] = useState('');
  const [climate, setClimate] = useState('');
  const [budget, setBudget] = useState('');
  const [outfit, setOutfit] = useState<any>(null);
  const [loadingOutfit, setLoadingOutfit] = useState(false);

  const handleBuildOutfit = async () => {
    if (!occasion.trim() || !climate.trim() || !budget.trim()) return;

    try {
      setLoadingOutfit(true);
      const response = await apiClient.buildOutfit(
        userId,
        occasion,
        climate,
        parseFloat(budget)
      );
      setOutfit(response.data);
      success('Outfit built successfully!');
    } catch (error) {
      console.error('Failed to build outfit:', error);
      showError('Failed to build outfit. Please try again.');
    } finally {
      setLoadingOutfit(false);
    }
  };

  // Price Scout States
  const [productQuery, setProductQuery] = useState('');
  const [priceComparison, setPriceComparison] = useState<any>(null);
  const [loadingPrice, setLoadingPrice] = useState(false);

  const handleComparePrice = async () => {
    if (!productQuery.trim()) return;

    try {
      setLoadingPrice(true);
      const response = await apiClient.comparePrice(productQuery);
      setPriceComparison(response.data);
      success('Price comparison complete!');
    } catch (error) {
      console.error('Failed to compare prices:', error);
      showError('Failed to compare prices. Please try again.');
    } finally {
      setLoadingPrice(false);
    }
  };

  return (
    <>
      <Head>
        <title>Lumi Shop - Smart Shopping Assistant</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
                <div className="w-8 h-8 bg-gradient-to-br from-lumi-shop to-orange-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">S</span>
                </div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Lumi Shop
                </h1>
              </Link>
              <UserMenu />
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Hero Section */}
          <Card className="mb-8 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20">
            <div className="text-center py-8">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">
                Your Smart Shopping Assistant
              </h2>
              <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                Find perfect gifts, build outfits, and compare prices with AI-powered recommendations
              </p>
            </div>
          </Card>

          {/* Tabs */}
          <div className="flex space-x-2 mb-8">
            <Button
              variant={activeTab === 'gifts' ? 'primary' : 'ghost'}
              onClick={() => setActiveTab('gifts')}
            >
              🎁 Gift Finder
            </Button>
            <Button
              variant={activeTab === 'outfits' ? 'primary' : 'ghost'}
              onClick={() => setActiveTab('outfits')}
            >
              👔 Outfit Builder
            </Button>
            <Button
              variant={activeTab === 'prices' ? 'primary' : 'ghost'}
              onClick={() => setActiveTab('prices')}
            >
              💰 Price Scout
            </Button>
          </div>

          {/* Gift Finder Tab */}
          {activeTab === 'gifts' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader title="Find the Perfect Gift" subtitle="Describe who you're shopping for" />

                <div className="space-y-4">
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g., Gift for my wife, 30, loves books & coffee, budget $80"
                    fullWidth
                  />

                  <Button
                    onClick={handleFindGifts}
                    disabled={!query.trim() || loading}
                    loading={loading}
                    fullWidth
                  >
                    Find Gifts
                  </Button>

                  <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-sm text-slate-700 dark:text-slate-300">
                    <strong>💡 Tip:</strong> Include age, interests, occasion, and budget for better recommendations.
                  </div>
                </div>
              </Card>

              <Card>
                <CardHeader title="Recommendations" subtitle="AI-powered gift suggestions" />

                {loading && (
                  <SkeletonCard />
                )}

                {!loading && !recommendations && (
                  <div className="text-center py-12">
                    <span className="text-6xl mb-4 block">🎁</span>
                    <p className="text-slate-600 dark:text-slate-400">
                      Enter a gift request to get started
                    </p>
                  </div>
                )}

                {!loading && recommendations && (
                  <div className="space-y-4">
                    {recommendations.reasoning && (
                      <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg text-sm">
                        <pre className="whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                          {recommendations.reasoning}
                        </pre>
                      </div>
                    )}

                    {recommendations.products && recommendations.products.length > 0 && (
                      <div className="space-y-3">
                        {recommendations.products.map((product: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-semibold text-slate-900 dark:text-white">
                                {product.name}
                              </h4>
                              <span className="text-lg font-bold text-lumi-shop">
                                ${product.price.toFixed(2)}
                              </span>
                            </div>
                            {product.description && (
                              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                                {product.description}
                              </p>
                            )}
                            {product.url && (
                              <a
                                href={product.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-lumi-shop hover:underline"
                              >
                                View Product →
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {recommendations.totalEstimate && (
                      <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400">Total Estimate</p>
                        <p className="text-2xl font-bold text-slate-900 dark:text-white">
                          ${recommendations.totalEstimate.toFixed(2)}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* Outfit Builder Tab */}
          {activeTab === 'outfits' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader title="Build Your Outfit" subtitle="Get a complete look" />

                <div className="space-y-4">
                  <Input
                    label="Occasion"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    placeholder="e.g., office, formal event, casual weekend"
                    fullWidth
                  />

                  <Input
                    label="Climate"
                    value={climate}
                    onChange={(e) => setClimate(e.target.value)}
                    placeholder="e.g., summer, winter, tropical"
                    fullWidth
                  />

                  <Input
                    label="Budget ($)"
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g., 300"
                    fullWidth
                  />

                  <Button
                    onClick={handleBuildOutfit}
                    disabled={!occasion || !climate || !budget || loadingOutfit}
                    loading={loadingOutfit}
                    fullWidth
                  >
                    Build Outfit
                  </Button>
                </div>
              </Card>

              <Card>
                <CardHeader title="Your Outfit" subtitle="Curated for you" />

                {loadingOutfit && (
                  <SkeletonCard />
                )}

                {!loadingOutfit && !outfit && (
                  <div className="text-center py-12">
                    <span className="text-6xl mb-4 block">👔</span>
                    <p className="text-slate-600 dark:text-slate-400">
                      Fill in the details to build an outfit
                    </p>
                  </div>
                )}

                {!loadingOutfit && outfit && (
                  <div className="space-y-4">
                    {outfit.reasoning && (
                      <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                        <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">
                          {outfit.reasoning}
                        </pre>
                      </div>
                    )}

                    {outfit.items && outfit.items.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
                          Recommended Items
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                          {outfit.items.map((item: any, idx: number) => (
                            <div
                              key={idx}
                              className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg text-center"
                            >
                              <p className="text-xs text-slate-600 dark:text-slate-400 uppercase mb-1">
                                {item.metadata?.category}
                              </p>
                              <p className="font-medium text-slate-900 dark:text-white text-sm">
                                {item.name}
                              </p>
                              <p className="text-lumi-shop font-semibold">
                                ${item.price.toFixed(2)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {outfit.totalCost && (
                      <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400">Total Cost</p>
                        <p className="text-2xl font-bold text-slate-900 dark:text-white">
                          ${outfit.totalCost.toFixed(2)}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* Price Scout Tab */}
          {activeTab === 'prices' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader title="Compare Prices" subtitle="Find the best deal" />

                <div className="space-y-4">
                  <Input
                    value={productQuery}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder="e.g., iPhone 15 Pro, Nike Air Jordan"
                    fullWidth
                  />

                  <Button
                    onClick={handleComparePrice}
                    disabled={!productQuery.trim() || loadingPrice}
                    loading={loadingPrice}
                    fullWidth
                  >
                    Compare Prices
                  </Button>

                  <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-sm text-slate-700 dark:text-slate-300">
                    <strong>💡 Tip:</strong> Be specific with product names and models for accurate comparisons.
                  </div>
                </div>
              </Card>

              <Card>
                <CardHeader title="Price Comparison" subtitle="Best deals found" />

                {loadingPrice && (
                  <SkeletonCard />
                )}

                {!loadingPrice && !priceComparison && (
                  <div className="text-center py-12">
                    <span className="text-6xl mb-4 block">💰</span>
                    <p className="text-slate-600 dark:text-slate-400">
                      Enter a product to compare prices
                    </p>
                  </div>
                )}

                {!loadingPrice && priceComparison && (
                  <div className="space-y-4">
                    {priceComparison.bestDeal && (
                      <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Best Deal</p>
                        <p className="text-xl font-bold text-green-600 dark:text-green-400">
                          {priceComparison.bestDeal.source}
                        </p>
                        <p className="text-2xl font-bold text-slate-900 dark:text-white">
                          ${priceComparison.bestDeal.price.toFixed(2)}
                        </p>
                        {priceComparison.bestDeal.savings > 0 && (
                          <p className="text-sm text-green-600 dark:text-green-400">
                            Save ${priceComparison.bestDeal.savings.toFixed(2)}
                          </p>
                        )}
                      </div>
                    )}

                    {priceComparison.sources && priceComparison.sources.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="font-semibold text-slate-900 dark:text-white">All Sources</h3>
                        {priceComparison.sources.map((source: any, idx: number) => (
                          <div
                            key={idx}
                            className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                          >
                            <div>
                              <p className="font-medium text-slate-900 dark:text-white">
                                {source.name}
                              </p>
                              <p className="text-xs text-slate-600 dark:text-slate-400">
                                {source.inStock ? '✅ In Stock' : '❌ Out of Stock'}
                                {source.shipping > 0 && ` • +$${source.shipping.toFixed(2)} shipping`}
                              </p>
                            </div>
                            <p className="text-lg font-bold text-slate-900 dark:text-white">
                              ${source.price.toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {priceComparison.recommendations && priceComparison.recommendations.length > 0 && (
                      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <h4 className="font-semibold text-slate-900 dark:text-white mb-2">
                          Recommendations
                        </h4>
                        <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                          {priceComparison.recommendations.map((rec: string, idx: number) => (
                            <li key={idx}>• {rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            </div>
          )}
        </main>
      </div>
    </>
  );
}

export default function ShopPage() {
  return (
    <ProtectedRoute>
      <LumiShopDashboard />
    </ProtectedRoute>
  );
}
