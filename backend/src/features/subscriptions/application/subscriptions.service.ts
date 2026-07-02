import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { StripeService } from './stripe.service';
import { RazorpayService } from './razorpay.service';
import { BillingService } from './billing.service';

@Injectable()
export class SubscriptionsService {
  constructor(
    private prisma: PrismaService,
    private stripeService: StripeService,
    private razorpayService: RazorpayService,
    private billingService: BillingService,
  ) {}

  async getSubscriptionInfo(userId: string) {
    return this.prisma.subscription.findUnique({
      where: { userId },
    });
  }

  async checkout(
    userId: string,
    provider: 'STRIPE' | 'RAZORPAY',
    plan: 'BASIC' | 'PRO' | 'PREMIUM',
    interval: 'MONTH' | 'YEAR',
    couponCode?: string,
  ) {
    let couponId = undefined;
    if (couponCode) {
      const coupon = await this.billingService.validateCoupon(couponCode);
      couponId = coupon.id; // Or mapping to Stripe coupon ID
    }

    if (provider === 'STRIPE') {
      return this.stripeService.createCheckoutSession(
        userId,
        plan,
        interval,
        couponId,
      );
    } else if (provider === 'RAZORPAY') {
      return this.razorpayService.createSubscriptionLink(
        userId,
        plan,
        interval,
        couponId,
      );
    }
    throw new BadRequestException('Invalid provider');
  }

  async cancelSubscription(userId: string) {
    const sub = await this.prisma.subscription.findUnique({
      where: { userId },
    });
    if (!sub) throw new BadRequestException('No active subscription');

    if (sub.provider === 'STRIPE') {
      await this.stripeService.cancelSubscription(userId);
    } else if (sub.provider === 'RAZORPAY') {
      await this.razorpayService.cancelSubscription(userId);
    } else {
      // Fallback
      await this.prisma.subscription.update({
        where: { userId },
        data: { cancelAtPeriodEnd: true },
      });
    }

    return { message: 'Subscription cancelled at period end' };
  }

  // Generic Webhook logic - mostly delegating or handling basic DB sync
  async handleStripeWebhook(event: any) {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userId = session.client_reference_id;
      const subId = session.subscription;

      if (userId) {
        // Stripe webhook metadata
        const plan = session.subscription_details?.metadata?.plan || session.metadata?.plan || 'PRO';

        await this.prisma.subscription.upsert({
          where: { userId },
          update: {
            plan,
            status: 'ACTIVE',
            provider: 'STRIPE',
            providerSubscriptionId: subId,
            cancelAtPeriodEnd: false,
          },
          create: {
            userId,
            plan,
            status: 'ACTIVE',
            provider: 'STRIPE',
            providerSubscriptionId: subId,
          },
        });
      }
    } else if (event.type === 'invoice.payment_succeeded') {
      const invoice = event.data.object;
      const customerEmail = invoice.customer_email;
      const user = await this.prisma.user.findUnique({
        where: { email: customerEmail },
      });
      if (user) {
        await this.prisma.invoice.create({
          data: {
            userId: user.id,
            amount: invoice.amount_paid / 100, // Stripe uses cents
            currency: invoice.currency.toUpperCase(),
            status: 'PAID',
            invoiceUrl: invoice.hosted_invoice_url,
            provider: 'STRIPE',
          },
        });
      }
    }
    return { received: true };
  }

  async handleRazorpayWebhook(event: any) {
    if (event.event === 'subscription.charged') {
      const sub = event.payload.subscription.entity;
      const notes = sub.notes;
      const userId = notes?.userId;
      if (userId) {
        await this.prisma.subscription.upsert({
          where: { userId },
          update: {
            plan: 'PRO',
            status: 'ACTIVE',
            provider: 'RAZORPAY',
            providerSubscriptionId: sub.id,
            cancelAtPeriodEnd: false,
          },
          create: {
            userId,
            plan: 'PRO',
            status: 'ACTIVE',
            provider: 'RAZORPAY',
            providerSubscriptionId: sub.id,
          },
        });

        // Create Invoice
        await this.prisma.invoice.create({
          data: {
            userId,
            amount: event.payload.payment.entity.amount / 100,
            currency: event.payload.payment.entity.currency,
            status: 'PAID',
            provider: 'RAZORPAY',
          },
        });
      }
    }
    return { received: true };
  }
}
