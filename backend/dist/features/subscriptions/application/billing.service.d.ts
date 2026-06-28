import { PrismaService } from '../../../prisma/prisma.service';
export declare class BillingService {
    private prisma;
    constructor(prisma: PrismaService);
    getUserInvoices(userId: string): Promise<{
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
}
