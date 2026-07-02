import { SubscriptionsService } from '../application/subscriptions.service';
import { BillingService } from '../application/billing.service';
import { StripeService } from '../application/stripe.service';
export declare class SubscriptionsController {
    private readonly subscriptionsService;
    private readonly billingService;
    private readonly stripeService;
    constructor(subscriptionsService: SubscriptionsService, billingService: BillingService, stripeService: StripeService);
    getSubscriptionInfo(req: any): Promise<{
        id: string;
        userId: string;
        plan: string;
        status: string;
        currentPeriodEnd: Date | null;
        provider: string;
        providerSubscriptionId: string | null;
        cancelAtPeriodEnd: boolean;
    } | null>;
    createCheckoutSession(req: any, provider: 'STRIPE' | 'RAZORPAY', plan: 'BASIC' | 'PRO' | 'PREMIUM', interval: 'MONTH' | 'YEAR', couponCode?: string): Promise<{
        url: any;
    }>;
    cancelSubscription(req: any): Promise<{
        message: string;
    }>;
    createPortalSession(req: any): Promise<{
        url: string;
    }>;
    getInvoices(req: any): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        status: string;
        provider: string;
        amount: number;
        currency: string;
        invoiceUrl: string | null;
    }[]>;
    validateCoupon(code: string): Promise<{
        id: string;
        createdAt: Date;
        code: string;
        discountPercent: number;
        maxUses: number | null;
        timesUsed: number;
    }>;
    handleStripeWebhook(req: any, signature: string): Promise<{
        received: boolean;
    }>;
    handleRazorpayWebhook(body: any): Promise<{
        received: boolean;
    }>;
}
