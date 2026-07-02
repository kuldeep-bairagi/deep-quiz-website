"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsModule = void 0;
const common_1 = require("@nestjs/common");
const subscriptions_controller_1 = require("./presentation/subscriptions.controller");
const subscriptions_service_1 = require("./application/subscriptions.service");
const stripe_service_1 = require("./application/stripe.service");
const razorpay_service_1 = require("./application/razorpay.service");
const billing_service_1 = require("./application/billing.service");
const prisma_module_1 = require("../../prisma/prisma.module");
let SubscriptionsModule = class SubscriptionsModule {
};
exports.SubscriptionsModule = SubscriptionsModule;
exports.SubscriptionsModule = SubscriptionsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [subscriptions_controller_1.SubscriptionsController],
        providers: [
            subscriptions_service_1.SubscriptionsService,
            stripe_service_1.StripeService,
            razorpay_service_1.RazorpayService,
            billing_service_1.BillingService,
        ],
        exports: [subscriptions_service_1.SubscriptionsService],
    })
], SubscriptionsModule);
//# sourceMappingURL=subscriptions.module.js.map