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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
const stripe_service_1 = require("./stripe.service");
const razorpay_service_1 = require("./razorpay.service");
const billing_service_1 = require("./billing.service");
let SubscriptionsService = class SubscriptionsService {
    prisma;
    stripeService;
    razorpayService;
    billingService;
    constructor(prisma, stripeService, razorpayService, billingService) {
        this.prisma = prisma;
        this.stripeService = stripeService;
        this.razorpayService = razorpayService;
        this.billingService = billingService;
    }
    async getSubscriptionInfo(userId) {
        return this.prisma.subscription.findUnique({
            where: { userId },
        });
    }
    async checkout(userId, provider, plan, interval, couponCode) {
        let couponId = undefined;
        if (couponCode) {
            const coupon = await this.billingService.validateCoupon(couponCode);
            couponId = coupon.id;
        }
        if (provider === 'STRIPE') {
            return this.stripeService.createCheckoutSession(userId, plan, interval, couponId);
        }
        else if (provider === 'RAZORPAY') {
            return this.razorpayService.createSubscriptionLink(userId, plan, interval, couponId);
        }
        throw new common_1.BadRequestException('Invalid provider');
    }
    async cancelSubscription(userId) {
        const sub = await this.prisma.subscription.findUnique({
            where: { userId },
        });
        if (!sub)
            throw new common_1.BadRequestException('No active subscription');
        if (sub.provider === 'STRIPE') {
            await this.stripeService.cancelSubscription(userId);
        }
        else if (sub.provider === 'RAZORPAY') {
            await this.razorpayService.cancelSubscription(userId);
        }
        else {
            await this.prisma.subscription.update({
                where: { userId },
                data: { cancelAtPeriodEnd: true },
            });
        }
        return { message: 'Subscription cancelled at period end' };
    }
    async handleStripeWebhook(event) {
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;
            const userId = session.client_reference_id;
            const subId = session.subscription;
            if (userId) {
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
        }
        else if (event.type === 'invoice.payment_succeeded') {
            const invoice = event.data.object;
            const customerEmail = invoice.customer_email;
            const user = await this.prisma.user.findUnique({
                where: { email: customerEmail },
            });
            if (user) {
                await this.prisma.invoice.create({
                    data: {
                        userId: user.id,
                        amount: invoice.amount_paid / 100,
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
    async handleRazorpayWebhook(event) {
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
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        stripe_service_1.StripeService,
        razorpay_service_1.RazorpayService,
        billing_service_1.BillingService])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map