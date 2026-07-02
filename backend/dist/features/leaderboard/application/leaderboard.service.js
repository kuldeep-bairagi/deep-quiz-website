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
exports.LeaderboardService = exports.LeaderboardScope = exports.LeaderboardPeriod = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
var LeaderboardPeriod;
(function (LeaderboardPeriod) {
    LeaderboardPeriod["ALL_TIME"] = "ALL_TIME";
    LeaderboardPeriod["WEEKLY"] = "WEEKLY";
    LeaderboardPeriod["MONTHLY"] = "MONTHLY";
})(LeaderboardPeriod || (exports.LeaderboardPeriod = LeaderboardPeriod = {}));
var LeaderboardScope;
(function (LeaderboardScope) {
    LeaderboardScope["GLOBAL"] = "GLOBAL";
    LeaderboardScope["FRIENDS"] = "FRIENDS";
    LeaderboardScope["COUNTRY"] = "COUNTRY";
    LeaderboardScope["STATE"] = "STATE";
    LeaderboardScope["COLLEGE"] = "COLLEGE";
})(LeaderboardScope || (exports.LeaderboardScope = LeaderboardScope = {}));
let LeaderboardService = class LeaderboardService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAdvancedLeaderboard(userId, dto) {
        const { period, scope, page = 1, limit = 20, search } = dto;
        const skip = (page - 1) * limit;
        let userProfile = await this.prisma.profile.findUnique({
            where: { userId },
            include: {
                user: {
                    include: {
                        sentFriendships: { where: { status: 'ACCEPTED' } },
                        receivedFriendships: { where: { status: 'ACCEPTED' } },
                    },
                },
            },
        });
        if (!userProfile) {
            await this.prisma.profile.create({
                data: { userId },
            });
            userProfile = await this.prisma.profile.findUnique({
                where: { userId },
                include: {
                    user: {
                        include: {
                            sentFriendships: { where: { status: 'ACCEPTED' } },
                            receivedFriendships: { where: { status: 'ACCEPTED' } },
                        },
                    },
                },
            });
        }
        if (!userProfile)
            throw new common_1.BadRequestException('User profile not found');
        const baseFilter = {};
        if (scope === LeaderboardScope.COUNTRY) {
            if (!userProfile.country)
                throw new common_1.BadRequestException('Set your country in settings first');
            baseFilter.country = userProfile.country;
        }
        else if (scope === LeaderboardScope.STATE) {
            if (!userProfile.state)
                throw new common_1.BadRequestException('Set your state in settings first');
            baseFilter.state = userProfile.state;
        }
        else if (scope === LeaderboardScope.COLLEGE) {
            if (!userProfile.college)
                throw new common_1.BadRequestException('Set your college in settings first');
            baseFilter.college = userProfile.college;
        }
        else if (scope === LeaderboardScope.FRIENDS) {
            const friendIds = [
                ...userProfile.user.sentFriendships.map((f) => f.addresseeId),
                ...userProfile.user.receivedFriendships.map((f) => f.requesterId),
                userId,
            ];
            baseFilter.userId = { in: friendIds };
        }
        let userFilter = {};
        if (search) {
            userFilter = {
                OR: [
                    { firstName: { contains: search, mode: 'insensitive' } },
                    { lastName: { contains: search, mode: 'insensitive' } },
                ],
            };
        }
        const finalProfileWhere = {
            ...baseFilter,
            ...(search ? { user: userFilter } : {}),
        };
        let results = [];
        let total = 0;
        if (period === LeaderboardPeriod.ALL_TIME) {
            const [profiles, count] = await Promise.all([
                this.prisma.profile.findMany({
                    where: finalProfileWhere,
                    orderBy: { totalScore: 'desc' },
                    skip,
                    take: limit,
                    include: {
                        user: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                email: true,
                            },
                        },
                    },
                }),
                this.prisma.profile.count({ where: finalProfileWhere }),
            ]);
            results = profiles.map((p) => ({
                userId: p.userId,
                score: p.totalScore,
                level: p.level,
                country: p.country,
                college: p.college,
                user: p.user,
            }));
            total = count;
        }
        else {
            const now = new Date();
            const startDate = new Date();
            if (period === LeaderboardPeriod.WEEKLY) {
                const day = startDate.getDay();
                const diff = startDate.getDate() - day + (day === 0 ? -6 : 1);
                startDate.setDate(diff);
                startDate.setHours(0, 0, 0, 0);
            }
            else {
                startDate.setDate(1);
                startDate.setHours(0, 0, 0, 0);
            }
            const matchingProfiles = await this.prisma.profile.findMany({
                where: finalProfileWhere,
                select: {
                    userId: true,
                    level: true,
                    country: true,
                    college: true,
                    user: { select: { id: true, firstName: true, lastName: true } },
                },
            });
            const userIds = matchingProfiles.map((p) => p.userId);
            const sessionAgg = await this.prisma.quizSession.groupBy({
                by: ['userId'],
                where: {
                    userId: { in: userIds },
                    startedAt: { gte: startDate },
                    status: 'COMPLETED',
                },
                _sum: { score: true },
            });
            const unsortedResults = sessionAgg.map((agg) => {
                const p = matchingProfiles.find((x) => x.userId === agg.userId);
                return {
                    userId: agg.userId,
                    score: agg._sum.score || 0,
                    level: p?.level,
                    country: p?.country,
                    college: p?.college,
                    user: p?.user,
                };
            });
            unsortedResults.sort((a, b) => b.score - a.score);
            total = unsortedResults.length;
            results = unsortedResults.slice(skip, skip + limit);
        }
        return {
            data: results,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
};
exports.LeaderboardService = LeaderboardService;
exports.LeaderboardService = LeaderboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LeaderboardService);
//# sourceMappingURL=leaderboard.service.js.map