import { Controller, Post, Get, Body, Req, Headers, UseGuards, Query } from '@nestjs/common';
import { SubscriptionsService } from '../application/subscriptions.service';
import { BillingService } from '../application/billing.service';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(
    private readonly subscriptionsService: SubscriptionsService,
    private readonly billingService: BillingService
  ) {}

  @Get('info')
  @UseGuards(JwtAuthGuard)
  getSubscriptionInfo(@Req() req: any) {
    return this.subscriptionsService.getSubscriptionInfo(req.user.id);
  }

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  createCheckoutSession(
    @Req() req: any, 
    @Body('provider') provider: 'STRIPE' | 'RAZORPAY',
    @Body('plan') plan: 'PRO' | 'PREMIUM',
    @Body('interval') interval: 'MONTH' | 'YEAR',
    @Body('couponCode') couponCode?: string
  ) {
    return this.subscriptionsService.checkout(req.user.id, provider, plan, interval, couponCode);
  }

  @Post('cancel')
  @UseGuards(JwtAuthGuard)
  cancelSubscription(@Req() req: any) {
    return this.subscriptionsService.cancelSubscription(req.user.id);
  }

  @Get('invoices')
  @UseGuards(JwtAuthGuard)
  getInvoices(@Req() req: any) {
    return this.billingService.getUserInvoices(req.user.id);
  }

  @Get('validate-coupon')
  @UseGuards(JwtAuthGuard)
  validateCoupon(@Query('code') code: string) {
    return this.billingService.validateCoupon(code);
  }

  // Webhooks
  @Post('webhook/stripe')
  handleStripeWebhook(@Body() body: any) {
    return this.subscriptionsService.handleStripeWebhook(body);
  }

  @Post('webhook/razorpay')
  handleRazorpayWebhook(@Body() body: any) {
    return this.subscriptionsService.handleRazorpayWebhook(body);
  }
}
