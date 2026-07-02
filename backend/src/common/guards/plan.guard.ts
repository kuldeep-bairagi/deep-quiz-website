import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PlanGuard implements CanActivate {
  constructor(private reflector: Reflector, private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPlans = this.reflector.get<string[]>('plans', context.getHandler());
    if (!requiredPlans) {
      return true; // No plan required
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    const subscription = await this.prisma.subscription.findUnique({
      where: { userId: user.id },
    });

    const userPlan = subscription?.plan || 'FREE';
    
    // PREMIUM includes PRO and BASIC. PRO includes BASIC.
    const planHierarchy = {
      'FREE': 0,
      'BASIC': 1,
      'PRO': 2,
      'PREMIUM': 3,
    };

    const userLevel = planHierarchy[userPlan as keyof typeof planHierarchy] || 0;
    
    const hasRequiredPlan = requiredPlans.some(plan => {
      const reqLevel = planHierarchy[plan as keyof typeof planHierarchy] || 0;
      return userLevel >= reqLevel;
    });

    if (!hasRequiredPlan) {
      throw new ForbiddenException(`This feature requires one of the following plans: ${requiredPlans.join(', ')}`);
    }

    return true;
  }
}
