import { SubscriptionsService } from '../application/subscriptions.service';
import { BillingService } from '../application/billing.service';
export declare class SubscriptionsController {
    private readonly subscriptionsService;
    private readonly billingService;
    constructor(subscriptionsService: SubscriptionsService, billingService: BillingService);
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
    createCheckoutSession(req: any, provider: 'STRIPE' | 'RAZORPAY', plan: 'PRO' | 'PREMIUM', interval: 'MONTH' | 'YEAR', couponCode?: string): Promise<{
        url: any;
    }>;
    cancelSubscription(req: any): Promise<{
        message: string;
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
    handleStripeWebhook(body: any): Promise<{
        received: boolean;
    }>;
    handleRazorpayWebhook(body: any): Promise<{
        received: boolean;
    }>;
}
