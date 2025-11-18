import { smartBuckets } from '../../buckets/client';
import { vultrClient } from '../../inference/vultr';
import { logger } from '../../utils/logger';

interface PriceComparison {
  productName: string;
  sources: {
    name: string;
    price: number;
    url: string;
    shipping?: number;
    inStock: boolean;
  }[];
  bestDeal: {
    source: string;
    price: number;
    totalCost: number;
    savings: number;
  };
  recommendations: string[];
}

export class PriceScoutAgent {
  async comparePrice(productQuery: string): Promise<PriceComparison> {
    try {
      logger.info('Comparing prices', { productQuery });

      // 1. Search across multiple sources using Vultr
      const results = await this.searchMultipleSources(productQuery);

      // 2. Analyze and compare prices
      const comparison = this.analyzePrices(productQuery, results);

      // 3. Cache results
      await this.cacheComparison(productQuery, comparison);

      logger.info('Price comparison completed', {
        productQuery,
        sourcesCount: comparison.sources.length,
      });

      return comparison;
    } catch (error) {
      logger.error('Price comparison failed', { error, productQuery });
      throw error;
    }
  }

  private async searchMultipleSources(query: string): Promise<any[]> {
    try {
      // In production, search multiple marketplaces
      // For now, simulate multiple sources

      const mockSources = [
        { name: 'Amazon', priceFactor: 1.0 },
        { name: 'eBay', priceFactor: 0.9 },
        { name: 'Walmart', priceFactor: 0.85 },
        { name: 'Target', priceFactor: 0.95 },
      ];

      const baseResults = await vultrClient.runProductSearch(query);

      const allResults: any[] = [];

      mockSources.forEach((source) => {
        baseResults.forEach((result) => {
          allResults.push({
            ...result,
            source: source.name,
            price: result.price * source.priceFactor,
            shipping: Math.random() > 0.5 ? 5.99 : 0,
            inStock: Math.random() > 0.2,
          });
        });
      });

      return allResults;
    } catch (error) {
      logger.error('Failed to search multiple sources', { error });
      return [];
    }
  }

  private analyzePrices(productName: string, results: any[]): PriceComparison {
    // Group by source
    const sourceMap: { [key: string]: any } = {};

    results.forEach((result) => {
      const source = result.source || 'Unknown';
      if (!sourceMap[source] || result.price < sourceMap[source].price) {
        sourceMap[source] = result;
      }
    });

    // Build sources array
    const sources = Object.entries(sourceMap).map(([name, result]) => ({
      name,
      price: result.price,
      url: result.url || `https://${name.toLowerCase()}.com`,
      shipping: result.shipping || 0,
      inStock: result.inStock !== false,
    }));

    // Find best deal
    const bestSource = sources
      .filter((s) => s.inStock)
      .sort((a, b) => {
        const totalA = a.price + (a.shipping || 0);
        const totalB = b.price + (b.shipping || 0);
        return totalA - totalB;
      })[0];

    const worstPrice = Math.max(...sources.map((s) => s.price));
    const savings = worstPrice - bestSource.price;

    const bestDeal = {
      source: bestSource.name,
      price: bestSource.price,
      totalCost: bestSource.price + (bestSource.shipping || 0),
      savings,
    };

    // Generate recommendations
    const recommendations = this.generateRecommendations(sources, bestDeal);

    return {
      productName,
      sources,
      bestDeal,
      recommendations,
    };
  }

  private generateRecommendations(sources: any[], bestDeal: any): string[] {
    const recommendations: string[] = [];

    recommendations.push(
      `Best deal: ${bestDeal.source} at $${bestDeal.price.toFixed(2)} (save $${bestDeal.savings.toFixed(2)})`
    );

    const freeShipping = sources.filter((s) => s.shipping === 0);
    if (freeShipping.length > 0 && freeShipping[0].name !== bestDeal.source) {
      recommendations.push(
        `${freeShipping[0].name} offers free shipping at $${freeShipping[0].price.toFixed(2)}`
      );
    }

    const outOfStock = sources.filter((s) => !s.inStock);
    if (outOfStock.length > 0) {
      recommendations.push(
        `Out of stock at: ${outOfStock.map((s) => s.name).join(', ')}`
      );
    }

    return recommendations;
  }

  private async cacheComparison(query: string, comparison: PriceComparison): Promise<void> {
    try {
      const key = `price-comparison-${Date.now()}.json`;
      await smartBuckets.putObject('lumi-shop-bucket', {
        key,
        content: JSON.stringify({ query, comparison, timestamp: new Date() }),
        contentType: 'application/json',
      });

      logger.debug('Price comparison cached', { key });
    } catch (error) {
      logger.error('Failed to cache price comparison', { error });
    }
  }

  async trackPrice(productQuery: string, targetPrice: number): Promise<void> {
    try {
      logger.info('Setting up price tracking', { productQuery, targetPrice });

      // In production, set up actual price tracking
      // For now, just log the request

      logger.info('Price tracking configured', { productQuery, targetPrice });
    } catch (error) {
      logger.error('Price tracking setup failed', { error });
    }
  }

  async getPriceHistory(productQuery: string, days: number = 30): Promise<any[]> {
    try {
      // In production, return actual price history from database
      // For now, generate mock history

      const history: any[] = [];
      const basePrice = 100;

      for (let i = days; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const variance = (Math.random() - 0.5) * 20;
        const price = basePrice + variance;

        history.push({
          date: date.toISOString().split('T')[0],
          price: Math.round(price * 100) / 100,
        });
      }

      return history;
    } catch (error) {
      logger.error('Failed to get price history', { error });
      return [];
    }
  }
}

export const priceScoutAgent = new PriceScoutAgent();
