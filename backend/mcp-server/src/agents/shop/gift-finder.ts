import { smartSQL } from '../../sql/client';
import { smartMemory } from '../../memory/client';
import { smartInference } from '../../inference/client';
import { vultrClient } from '../../inference/vultr';
import { logger } from '../../utils/logger';
import { Product, ShoppingPersona, ShoppingRecommendation } from '../../types';

export class GiftFinderAgent {
  async findGifts(
    userId: string,
    query: string,
    persona?: ShoppingPersona
  ): Promise<ShoppingRecommendation> {
    try {
      logger.info('Finding gifts', { userId, query });

      // 1. Parse query to extract persona if not provided
      const giftPersona = persona || this.parseQuery(query);

      // 2. Get user's shopping preferences
      const shopMemory = await smartMemory.getShopMemory(userId);

      // 3. Search for products using Vultr compute
      const productResults = await vultrClient.runProductSearch(
        this.buildSearchQuery(giftPersona)
      );

      // 4. Use SmartInference to rank and explain recommendations
      const inferenceResult = await smartInference.runShopRecommend(userId, query);

      // 5. Filter and format products
      const products = this.formatProducts(productResults, giftPersona);

      // 6. Generate reasoning
      const reasoning = this.generateReasoning(giftPersona, products);

      // 7. Save shopping request
      await this.saveShoppingRequest(userId, query, giftPersona, products);

      const recommendation: ShoppingRecommendation = {
        products: products.slice(0, 5), // Top 5 recommendations
        reasoning,
        totalEstimate: this.calculateTotal(products.slice(0, 5)),
      };

      logger.info('Gift recommendations generated', {
        userId,
        count: recommendation.products.length,
      });

      return recommendation;
    } catch (error) {
      logger.error('Gift finding failed', { error, userId });
      throw error;
    }
  }

  private parseQuery(query: string): ShoppingPersona {
    // Simple parsing - in production, use NLP
    const persona: ShoppingPersona = {};

    // Extract age
    const ageMatch = query.match(/(\d+)[\s-]?(years old|yo|y\/o)?/i);
    if (ageMatch) {
      persona.recipientAge = parseInt(ageMatch[1]);
    }

    // Extract gender
    if (/\b(he|him|his|father|dad|brother|boyfriend|husband)\b/i.test(query)) {
      persona.recipientGender = 'male';
    } else if (/\b(she|her|hers|mother|mom|sister|girlfriend|wife)\b/i.test(query)) {
      persona.recipientGender = 'female';
    }

    // Extract budget
    const budgetMatch = query.match(/\$?(\d+)/);
    if (budgetMatch) {
      persona.budget = parseInt(budgetMatch[1]);
    }

    // Extract interests
    const interests: string[] = [];
    const interestKeywords = [
      'reading', 'books', 'coffee', 'tea', 'cooking', 'gaming',
      'music', 'art', 'sports', 'tech', 'fashion', 'travel'
    ];

    interestKeywords.forEach((keyword) => {
      if (query.toLowerCase().includes(keyword)) {
        interests.push(keyword);
      }
    });

    if (interests.length > 0) {
      persona.interests = interests;
    }

    return persona;
  }

  private buildSearchQuery(persona: ShoppingPersona): string {
    const parts: string[] = [];

    if (persona.interests && persona.interests.length > 0) {
      parts.push(...persona.interests);
    }

    if (persona.recipientGender) {
      parts.push(persona.recipientGender);
    }

    if (persona.recipientAge) {
      if (persona.recipientAge < 18) {
        parts.push('young');
      } else if (persona.recipientAge > 60) {
        parts.push('senior');
      }
    }

    parts.push('gift');

    return parts.join(' ');
  }

  private formatProducts(results: any[], persona: ShoppingPersona): Product[] {
    return results
      .filter((r) => {
        // Filter by budget if specified
        if (persona.budget && r.price > persona.budget) {
          return false;
        }
        return true;
      })
      .map((r) => ({
        name: r.name,
        description: r.description,
        url: r.url,
        price: r.price,
        currency: 'USD',
        metadata: {
          category: r.category,
          rating: r.rating,
        },
      }));
  }

  private generateReasoning(persona: ShoppingPersona, products: Product[]): string {
    const parts: string[] = [];

    parts.push('Based on your request, I found these gift recommendations:\n');

    if (persona.interests && persona.interests.length > 0) {
      parts.push(`\n**Interests**: ${persona.interests.join(', ')}`);
    }

    if (persona.budget) {
      parts.push(`**Budget**: $${persona.budget}`);
    }

    if (persona.recipientAge) {
      parts.push(`**Age**: ${persona.recipientAge}`);
    }

    parts.push('\n**Why these gifts?**');
    parts.push('Each recommendation is selected to match the recipient\'s interests and your budget.');

    return parts.join('\n');
  }

  private async saveShoppingRequest(
    userId: string,
    query: string,
    persona: ShoppingPersona,
    products: Product[]
  ): Promise<void> {
    try {
      // Save request
      const request = await smartSQL.insert('shopping_requests', {
        user_id: userId,
        query,
        persona: JSON.stringify(persona),
        created_at: new Date(),
      });

      // Save suggestions
      for (const product of products.slice(0, 5)) {
        await smartSQL.insert('shopping_suggestions', {
          request_id: request.id,
          product_name: product.name,
          product_url: product.url || '',
          price: product.price,
          currency: product.currency,
          metadata: JSON.stringify(product.metadata || {}),
          created_at: new Date(),
        });
      }

      logger.debug('Shopping request saved', { userId, requestId: request.id });
    } catch (error) {
      logger.error('Failed to save shopping request', { error });
    }
  }

  private calculateTotal(products: Product[]): number {
    return products.reduce((sum, p) => sum + p.price, 0);
  }

  async getShoppingHistory(userId: string, limit: number = 10): Promise<any[]> {
    try {
      return await smartSQL.query(
        `SELECT sr.id, sr.query, sr.persona, sr.created_at,
                COUNT(ss.id) as suggestions_count
         FROM lumi_core.shopping_requests sr
         LEFT JOIN lumi_core.shopping_suggestions ss ON sr.id = ss.request_id
         WHERE sr.user_id = $1
         GROUP BY sr.id
         ORDER BY sr.created_at DESC
         LIMIT $2`,
        [userId, limit]
      );
    } catch (error) {
      logger.error('Failed to get shopping history', { error });
      return [];
    }
  }
}

export const giftFinderAgent = new GiftFinderAgent();
