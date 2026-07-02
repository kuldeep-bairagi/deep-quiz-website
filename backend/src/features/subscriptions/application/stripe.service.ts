import { Injectable, InternalServerErrorException } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor(private prisma: PrismaService) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock', {
      apiVersion: '2026-06-24.dahlia',
    });
  }

  async createCheckoutSession(
    userId: string,
    plan: string,
    interval: string,
    couponId?: string,
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    // Use REAL Price IDs from environment variables
    let priceId = process.env.PRICE_BASIC_MONTHLY;
    if (plan === 'PRO') priceId = interval === 'YEAR' ? process.env.PRICE_PRO_YEARLY : process.env.PRICE_PRO_MONTHLY;
    else if (plan === 'PREMIUM') priceId = interval === 'YEAR' ? process.env.PRICE_PREMIUM_YEARLY : process.env.PRICE_PREMIUM_MONTHLY;
    else if (plan === 'BASIC') priceId = interval === 'YEAR' ? process.env.PRICE_BASIC_YEARLY : process.env.PRICE_BASIC_MONTHLY;

    let stripeCustomerId = user?.stripeCustomerId;
    if (!stripeCustomerId) {
      const customer = await this.stripe.customers.create({
        email: user?.email,
        metadata: { userId },
      });
      stripeCustomerId = customer.id;
      await this.prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId },
      });
    }

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      payment_method_types: ['card'],
      mode: 'subscription',
      customer: stripeCustomerId,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/success`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/failed`,
      client_reference_id: userId,
      subscription_data: {
        metadata: { userId, plan },
      },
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
    const sub = await this.prisma.subscription.findUnique({
      where: { userId },
    });
    if (sub?.providerSubscriptionId && sub.provider === 'STRIPE') {
      await this.stripe.subscriptions.update(sub.providerSubscriptionId, {
        cancel_at_period_end: true,
      });
      await this.prisma.subscription.update({
        where: { userId },
        data: { cancelAtPeriodEnd: true },
      });
    }
  }

  async createBillingPortalSession(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.stripeCustomerId) throw new InternalServerErrorException('No Stripe customer ID found');
    const session = await this.stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/profile/billing`,
    });
    return { url: session.url };
  }

  async verifyWebhookSignature(payload: any, signature: string) {
    return this.stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || '',
    );
  }
}
