import { PrismaService } from '../../../prisma/prisma.service';
export declare class RazorpayService {
    private prisma;
    private razorpay;
    constructor(prisma: PrismaService);
    createSubscriptionLink(userId: string, plan: string, interval: string, couponId?: string): Promise<{
        url: any;
    }>;
    cancelSubscription(userId: string): Promise<void>;
}
