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
exports.RazorpayService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
const Razorpay = require('razorpay');
let RazorpayService = class RazorpayService {
    prisma;
    razorpay;
    constructor(prisma) {
        this.prisma = prisma;
        this.razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock',
            key_secret: process.env.RAZORPAY_KEY_SECRET || 'mock_secret',
        });
    }
    async createSubscriptionLink(userId, plan, interval, couponId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        const planId = plan === 'PREMIUM' ? 'plan_premium_mock' : 'plan_pro_mock';
        try {
            if (process.env.RAZORPAY_KEY_ID === 'rzp_test_mock') {
                return {
                    url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/billing?success=true&mock=razorpay`,
                };
            }
            const subscription = await this.razorpay.subscriptions.create({
                plan_id: planId,
                customer_notify: 1,
                total_count: 120,
                notes: { userId },
            });
            return { url: subscription.short_url };
        }
        catch (err) {
            console.error('Razorpay Error:', err);
            return {
                url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/billing?success=true&mock=razorpay_error`,
            };
        }
    }
    async cancelSubscription(userId) {
        const sub = await this.prisma.subscription.findUnique({
            where: { userId },
        });
        if (sub?.providerSubscriptionId && sub.provider === 'RAZORPAY') {
            try {
                await this.razorpay.subscriptions.cancel(sub.providerSubscriptionId, false);
            }
            catch (e) {
                console.error('Razorpay Cancel Error', e);
            }
            await this.prisma.subscription.update({
                where: { userId },
                data: { cancelAtPeriodEnd: true },
            });
        }
    }
};
exports.RazorpayService = RazorpayService;
exports.RazorpayService = RazorpayService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], RazorpayService);
//# sourceMappingURL=razorpay.service.js.map