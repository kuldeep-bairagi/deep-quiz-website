import { Module } from '@nestjs/common';
import { SubscriptionsController } from './presentation/subscriptions.controller';
import { SubscriptionsService } from './application/subscriptions.service';
import { StripeService } from './application/stripe.service';
import { RazorpayService } from './application/razorpay.service';
import { BillingService } from './application/billing.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SubscriptionsController],
  providers: [
    SubscriptionsService,
    StripeService,
    RazorpayService,
    BillingService,
  ],
  exports: [SubscriptionsService],
})
export class SubscriptionsModule {}
