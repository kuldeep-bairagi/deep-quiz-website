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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsController = void 0;
const common_1 = require("@nestjs/common");
const subscriptions_service_1 = require("../application/subscriptions.service");
const billing_service_1 = require("../application/billing.service");
const stripe_service_1 = require("../application/stripe.service");
const jwt_auth_guard_1 = require("../../auth/presentation/guards/jwt-auth.guard");
let SubscriptionsController = class SubscriptionsController {
    subscriptionsService;
    billingService;
    stripeService;
    constructor(subscriptionsService, billingService, stripeService) {
        this.subscriptionsService = subscriptionsService;
        this.billingService = billingService;
        this.stripeService = stripeService;
    }
    getSubscriptionInfo(req) {
        return this.subscriptionsService.getSubscriptionInfo(req.user.id);
    }
    createCheckoutSession(req, provider, plan, interval, couponCode) {
        return this.subscriptionsService.checkout(req.user.id, provider, plan, interval, couponCode);
    }
    cancelSubscription(req) {
        return this.subscriptionsService.cancelSubscription(req.user.id);
    }
    createPortalSession(req) {
        return this.stripeService.createBillingPortalSession(req.user.id);
    }
    getInvoices(req) {
        return this.billingService.getUserInvoices(req.user.id);
    }
    validateCoupon(code) {
        return this.billingService.validateCoupon(code);
    }
    async handleStripeWebhook(req, signature) {
        let event;
        try {
            event = await this.stripeService.verifyWebhookSignature(req.rawBody || req.body, signature);
        }
        catch (err) {
            throw new Error(`Webhook Error: ${err.message}`);
        }
        return this.subscriptionsService.handleStripeWebhook(event);
    }
    handleRazorpayWebhook(body) {
        return this.subscriptionsService.handleRazorpayWebhook(body);
    }
};
exports.SubscriptionsController = SubscriptionsController;
__decorate([
    (0, common_1.Get)('info'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "getSubscriptionInfo", null);
__decorate([
    (0, common_1.Post)('checkout'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)('provider')),
    __param(2, (0, common_1.Body)('plan')),
    __param(3, (0, common_1.Body)('interval')),
    __param(4, (0, common_1.Body)('couponCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "createCheckoutSession", null);
__decorate([
    (0, common_1.Post)('cancel'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "cancelSubscription", null);
__decorate([
    (0, common_1.Post)('portal'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "createPortalSession", null);
__decorate([
    (0, common_1.Get)('invoices'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "getInvoices", null);
__decorate([
    (0, common_1.Get)('validate-coupon'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Query)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "validateCoupon", null);
__decorate([
    (0, common_1.Post)('webhook/stripe'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Headers)('stripe-signature')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "handleStripeWebhook", null);
__decorate([
    (0, common_1.Post)('webhook/razorpay'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "handleRazorpayWebhook", null);
exports.SubscriptionsController = SubscriptionsController = __decorate([
    (0, common_1.Controller)('subscriptions'),
    __metadata("design:paramtypes", [subscriptions_service_1.SubscriptionsService,
        billing_service_1.BillingService,
        stripe_service_1.StripeService])
], SubscriptionsController);
//# sourceMappingURL=subscriptions.controller.js.map