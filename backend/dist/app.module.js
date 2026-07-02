"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const users_module_1 = require("./features/users/users.module");
const auth_module_1 = require("./features/auth/auth.module");
const prisma_module_1 = require("./prisma/prisma.module");
const categories_module_1 = require("./features/categories/categories.module");
const topics_module_1 = require("./features/topics/topics.module");
const questions_module_1 = require("./features/questions/questions.module");
const ai_module_1 = require("./features/ai/ai.module");
const results_module_1 = require("./features/results/results.module");
const gamification_module_1 = require("./features/gamification/gamification.module");
const review_module_1 = require("./features/review/review.module");
const subscriptions_module_1 = require("./features/subscriptions/subscriptions.module");
const admin_module_1 = require("./features/admin/admin.module");
const leaderboard_module_1 = require("./features/leaderboard/leaderboard.module");
const community_module_1 = require("./features/community/community.module");
const social_module_1 = require("./features/social/social.module");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const cache_manager_1 = require("@nestjs/cache-manager");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            throttler_1.ThrottlerModule.forRoot([
                {
                    ttl: 60000,
                    limit: 100,
                },
            ]),
            cache_manager_1.CacheModule.register({
                isGlobal: true,
                ttl: 30000,
            }),
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            prisma_module_1.PrismaModule,
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            categories_module_1.CategoriesModule,
            topics_module_1.TopicsModule,
            questions_module_1.QuestionsModule,
            ai_module_1.AiModule,
            results_module_1.ResultsModule,
            gamification_module_1.GamificationModule,
            review_module_1.ReviewModule,
            subscriptions_module_1.SubscriptionsModule,
            admin_module_1.AdminModule,
            leaderboard_module_1.LeaderboardModule,
            community_module_1.CommunityModule,
            social_module_1.SocialModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            app_service_1.AppService,
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map