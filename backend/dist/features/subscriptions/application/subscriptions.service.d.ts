import { PrismaService } from '../../../prisma/prisma.service';
import { StripeService } from './stripe.service';
import { RazorpayService } from './razorpay.service';
import { BillingService } from './billing.service';
export declare class SubscriptionsService {
    private prisma;
    private stripeService;
    private razorpayService;
    private billingService;
    constructor(prisma: PrismaService, stripeService: StripeService, razorpayService: RazorpayService, billingService: BillingService);
    getSubscriptionInfo(userId: string): Promise<{
        id: string;
        userId: string;
        plan: string;
        status: string;
        currentPeriodEnd: Date | null;
        provider: string;
        providerSubscriptionId: string | null;
        cancelAtPeriodEnd: boolean;
    } | null>;
    checkout(userId: string, provider: 'STRIPE' | 'RAZORPAY', plan: 'BASIC' | 'PRO' | 'PREMIUM', interval: 'MONTH' | 'YEAR', couponCode?: string): Promise<{
        url: any;
    }>;
    cancelSubscription(userId: string): Promise<{
        message: string;
    }>;
    handleStripeWebhook(event: any): Promise<{
        received: boolean;
    }>;
    handleRazorpayWebhook(event: any): Promise<{
        received: boolean;
    }>;
}
