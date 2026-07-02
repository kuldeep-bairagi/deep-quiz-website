"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeService = void 0;
const common_1 = require("@nestjs/common");
const stripe_1 = __importDefault(require("stripe"));
const prisma_service_1 = require("../../../prisma/prisma.service");
let StripeService = class StripeService {
    prisma;
    stripe;
    constructor(prisma) {
        this.prisma = prisma;
        this.stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY || 'sk_test_mock', {
            apiVersion: '2026-06-24.dahlia',
        });
    }
    async createCheckoutSession(userId, plan, interval, couponId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        let priceId = process.env.PRICE_BASIC_MONTHLY;
        if (plan === 'PRO')
            priceId = interval === 'YEAR' ? process.env.PRICE_PRO_YEARLY : process.env.PRICE_PRO_MONTHLY;
        else if (plan === 'PREMIUM')
            priceId = interval === 'YEAR' ? process.env.PRICE_PREMIUM_YEARLY : process.env.PRICE_PREMIUM_MONTHLY;
        else if (plan === 'BASIC')
            priceId = interval === 'YEAR' ? process.env.PRICE_BASIC_YEARLY : process.env.PRICE_BASIC_MONTHLY;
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
        const sessionParams = {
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
        }
        const session = await this.stripe.checkout.sessions.create(sessionParams);
        return { url: session.url };
    }
    async cancelSubscription(userId) {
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
    async createBillingPortalSession(userId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user?.stripeCustomerId)
            throw new common_1.InternalServerErrorException('No Stripe customer ID found');
        const session = await this.stripe.billingPortal.sessions.create({
            customer: user.stripeCustomerId,
            return_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/profile/billing`,
        });
        return { url: session.url };
    }
    async verifyWebhookSignature(payload, signature) {
        return this.stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET || '');
    }
};
exports.StripeService = StripeService;
exports.StripeService = StripeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StripeService);
//# sourceMappingURL=stripe.service.js.map