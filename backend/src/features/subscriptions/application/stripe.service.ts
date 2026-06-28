import { Injectable, InternalServerErrorException } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor(private prisma: PrismaService) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock', {
      apiVersion: '2026-06-24.dahlia' as any,
    });
  }

  async createCheckoutSession(userId: string, plan: string, interval: string, couponId?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    
    // Mock prices
    const amount = plan === 'PREMIUM' ? (interval === 'YEAR' ? 19999 : 1999) : (interval === 'YEAR' ? 9999 : 999);
    
    let stripeCustomerId = user?.stripeCustomerId;
    if (!stripeCustomerId) {
      const customer = await this.stripe.customers.create({ email: user?.email, metadata: { userId } });
      stripeCustomerId = customer.id;
      await this.prisma.user.update({ where: { id: userId }, data: { stripeCustomerId } });
    }

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      payment_method_types: ['card'],
      mode: 'subscription',
      customer: stripeCustomerId,
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: `${plan} Subscription` },
          unit_amount: amount,
          recurring: { interval: interval === 'YEAR' ? 'year' : 'month' },
        },
        quantity: 1,
      }],
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/billing?success=true`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/pricing?canceled=true`,
      client_reference_id: userId,
    };

    if (couponId) {
      // Create a dynamic coupon in Stripe or pass an existing one
      // For MVP, we'll just apply a dummy hardcoded discount or let Stripe handle it if we synced it
      // sessionParams.discounts = [{ coupon: couponId }];
    }

    const session = await this.stripe.checkout.sessions.create(sessionParams);
    return { url: session.url };
  }

  async cancelSubscription(userId: string) {
    const sub = await this.prisma.subscription.findUnique({ where: { userId } });
    if (sub?.providerSubscriptionId && sub.provider === 'STRIPE') {
      await this.stripe.subscriptions.update(sub.providerSubscriptionId, { cancel_at_period_end: true });
      await this.prisma.subscription.update({
        where: { userId },
        data: { cancelAtPeriodEnd: true }
      });
    }
  }
}
