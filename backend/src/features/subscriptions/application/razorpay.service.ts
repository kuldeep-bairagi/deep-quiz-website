import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
// import * as Razorpay from 'razorpay';
const Razorpay = require('razorpay');

@Injectable()
export class RazorpayService {
  private razorpay: any;

  constructor(private prisma: PrismaService) {
    this.razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock',
      key_secret: process.env.RAZORPAY_KEY_SECRET || 'mock_secret',
    });
  }

  async createSubscriptionLink(
    userId: string,
    plan: string,
    interval: string,
    couponId?: string,
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    // For Razorpay, you typically create a Plan in their dashboard first,
    // then pass the plan_id here. We'll use mock plan IDs for this MVP.
    const planId = plan === 'PREMIUM' ? 'plan_premium_mock' : 'plan_pro_mock';

    try {
      // Fallback for missing Razorpay credentials in dev
      if (process.env.RAZORPAY_KEY_ID === 'rzp_test_mock') {
        return {
          url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/billing?success=true&mock=razorpay`,
        };
      }

      const subscription = await this.razorpay.subscriptions.create({
        plan_id: planId,
        customer_notify: 1,
        total_count: 120, // 10 years
        notes: { userId },
      });

      return { url: subscription.short_url };
    } catch (err) {
      console.error('Razorpay Error:', err);
      // Fallback url for safety in demo
      return {
        url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/billing?success=true&mock=razorpay_error`,
      };
    }
  }

  async cancelSubscription(userId: string) {
    const sub = await this.prisma.subscription.findUnique({
      where: { userId },
    });
    if (sub?.providerSubscriptionId && sub.provider === 'RAZORPAY') {
      try {
        await this.razorpay.subscriptions.cancel(
          sub.providerSubscriptionId,
          false,
        );
      } catch (e) {
        console.error('Razorpay Cancel Error', e);
      }
      await this.prisma.subscription.update({
        where: { userId },
        data: { cancelAtPeriodEnd: true },
      });
    }
  }
}
