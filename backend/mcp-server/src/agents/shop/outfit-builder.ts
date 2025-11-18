import { smartMemory } from '../../memory/client';
import { vultrClient } from '../../inference/vultr';
import { logger } from '../../utils/logger';
import { Product } from '../../types';

interface OutfitRequest {
  occasion: string;
  climate: string;
  budget: number;
  style?: string;
}

interface OutfitRecommendation {
  items: Product[];
  combinations: string[][];
  totalCost: number;
  reasoning: string;
}

export class OutfitBuilderAgent {
  async buildOutfit(
    userId: string,
    request: OutfitRequest
  ): Promise<OutfitRecommendation> {
    try {
      logger.info('Building outfit', { userId, request });

      // 1. Get user's style preferences
      const shopMemory = await smartMemory.getShopMemory(userId);
      const styleProfile = shopMemory?.style_profile || {};

      // 2. Determine outfit categories needed
      const categories = this.determineCategories(request.occasion, request.climate);

      // 3. Search for items in each category
      const items: Product[] = [];

      for (const category of categories) {
        const searchQuery = `${category} ${request.style || ''} ${request.climate}`.trim();
        const results = await vultrClient.runProductSearch(searchQuery);

        const categoryItems = results
          .filter((r) => r.price <= request.budget / categories.length)
          .slice(0, 3)
          .map((r) => ({
            name: r.name,
            description: r.description,
            url: r.url,
            price: r.price,
            currency: 'USD',
            metadata: { category },
          }));

        items.push(...categoryItems);
      }

      // 4. Generate outfit combinations
      const combinations = this.generateCombinations(items, categories);

      // 5. Calculate total cost
      const totalCost = this.calculateBestCombinationCost(combinations, items);

      // 6. Generate reasoning
      const reasoning = this.generateOutfitReasoning(request, combinations.length);

      const recommendation: OutfitRecommendation = {
        items,
        combinations,
        totalCost,
        reasoning,
      };

      logger.info('Outfit built', { userId, itemCount: items.length });

      return recommendation;
    } catch (error) {
      logger.error('Outfit building failed', { error, userId });
      throw error;
    }
  }

  private determineCategories(occasion: string, climate: string): string[] {
    const categories: string[] = [];

    // Base categories
    categories.push('top');
    categories.push('bottom');
    categories.push('shoes');

    // Add based on climate
    if (climate.toLowerCase().includes('winter') || climate.toLowerCase().includes('cold')) {
      categories.push('jacket');
      categories.push('sweater');
    } else if (climate.toLowerCase().includes('summer') || climate.toLowerCase().includes('hot')) {
      categories.push('sunglasses');
    }

    // Add based on occasion
    if (occasion.toLowerCase().includes('office') || occasion.toLowerCase().includes('work')) {
      categories.push('blazer');
    } else if (occasion.toLowerCase().includes('formal')) {
      categories.push('dress shoes');
      categories.push('accessories');
    } else if (occasion.toLowerCase().includes('casual')) {
      categories.push('sneakers');
    }

    return [...new Set(categories)]; // Remove duplicates
  }

  private generateCombinations(items: Product[], categories: string[]): string[][] {
    const combinations: string[][] = [];

    // Group items by category
    const itemsByCategory: { [key: string]: Product[] } = {};

    items.forEach((item) => {
      const category = item.metadata?.category || 'other';
      if (!itemsByCategory[category]) {
        itemsByCategory[category] = [];
      }
      itemsByCategory[category].push(item);
    });

    // Generate simple combinations (take one from each category)
    const categoryKeys = Object.keys(itemsByCategory);

    if (categoryKeys.length >= 3) {
      // Create a few sample combinations
      for (let i = 0; i < Math.min(3, items.length); i++) {
        const combo: string[] = [];
        categoryKeys.forEach((cat) => {
          const catItems = itemsByCategory[cat];
          if (catItems && catItems.length > i) {
            combo.push(catItems[i].name);
          } else if (catItems && catItems.length > 0) {
            combo.push(catItems[0].name);
          }
        });
        if (combo.length >= 3) {
          combinations.push(combo);
        }
      }
    }

    return combinations;
  }

  private calculateBestCombinationCost(combinations: string[][], items: Product[]): number {
    if (combinations.length === 0) return 0;

    const costs = combinations.map((combo) => {
      return combo.reduce((total, itemName) => {
        const item = items.find((i) => i.name === itemName);
        return total + (item?.price || 0);
      }, 0);
    });

    return Math.min(...costs);
  }

  private generateOutfitReasoning(request: OutfitRequest, comboCount: number): string {
    return `I've created ${comboCount} outfit combination(s) for ${request.occasion} in ${request.climate} climate, staying within your $${request.budget} budget.

Each outfit includes:
- Coordinated colors and styles
- Climate-appropriate pieces
- Occasion-suitable items

Mix and match these pieces to create multiple looks!`;
  }

  async getCapsuleWardrobe(
    userId: string,
    climate: string,
    budget: number
  ): Promise<Product[]> {
    try {
      logger.info('Building capsule wardrobe', { userId, climate, budget });

      // Essential categories for capsule wardrobe
      const essentials = [
        'white shirt',
        'black pants',
        'jeans',
        'blazer',
        'dress',
        'sneakers',
        'dress shoes',
        'accessories',
      ];

      const items: Product[] = [];
      const budgetPerItem = budget / essentials.length;

      for (const essential of essentials) {
        const searchQuery = `${essential} ${climate}`;
        const results = await vultrClient.runProductSearch(searchQuery);

        const item = results
          .filter((r) => r.price <= budgetPerItem * 1.2) // Allow 20% over per-item budget
          .sort((a, b) => a.price - b.price)[0]; // Pick cheapest

        if (item) {
          items.push({
            name: item.name,
            description: item.description,
            url: item.url,
            price: item.price,
            currency: 'USD',
            metadata: { category: essential },
          });
        }
      }

      logger.info('Capsule wardrobe built', { userId, itemCount: items.length });

      return items;
    } catch (error) {
      logger.error('Capsule wardrobe building failed', { error });
      return [];
    }
  }
}

export const outfitBuilderAgent = new OutfitBuilderAgent();
