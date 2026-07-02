import { PrismaService } from '../../../prisma/prisma.service';
export declare class StripeService {
    private prisma;
    private stripe;
    constructor(prisma: PrismaService);
    createCheckoutSession(userId: string, plan: string, interval: string, couponId?: string): Promise<{
        url: string | null;
    }>;
    cancelSubscription(userId: string): Promise<void>;
    createBillingPortalSession(userId: string): Promise<{
        url: string;
    }>;
    verifyWebhookSignature(payload: any, signature: string): Promise<import("node_modules/stripe/cjs/resources/Events").Event>;
}
