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
exports.AiController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const ai_service_1 = require("../application/ai.service");
const generate_quiz_dto_1 = require("./dto/generate-quiz.dto");
const jwt_auth_guard_1 = require("../../auth/presentation/guards/jwt-auth.guard");
const plan_guard_1 = require("../../../common/guards/plan.guard");
const plans_decorator_1 = require("../../../common/decorators/plans.decorator");
let AiController = class AiController {
    aiService;
    constructor(aiService) {
        this.aiService = aiService;
    }
    async extractText(file) {
        if (!file) {
            throw new common_1.BadRequestException('No file provided');
        }
        const text = await this.aiService.extractTextFromFile(file);
        return { text };
    }
    generateQuiz(req, generateQuizDto) {
        return this.aiService.generateQuiz(generateQuizDto, req.user.id);
    }
    tutorChat(req, message, history) {
        return this.aiService.tutorChat(req.user.id, message, history);
    }
    analyzePerformance(userId) {
        return this.aiService.analyzePerformance(userId);
    }
    generateStudyPlan(req) {
        return this.aiService.generateStudyPlan(req.user.id);
    }
    generateFlashcards(topicId) {
        return this.aiService.generateFlashcards(topicId);
    }
};
exports.AiController = AiController;
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('extract-text'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "extractText", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('generate-quiz'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, generate_quiz_dto_1.GenerateQuizDto]),
    __metadata("design:returntype", void 0)
], AiController.prototype, "generateQuiz", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, plan_guard_1.PlanGuard),
    (0, plans_decorator_1.RequirePlan)('PRO'),
    (0, common_1.Post)('tutor'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)('message')),
    __param(2, (0, common_1.Body)('history')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Array]),
    __metadata("design:returntype", void 0)
], AiController.prototype, "tutorChat", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, plan_guard_1.PlanGuard),
    (0, plans_decorator_1.RequirePlan)('PRO'),
    (0, common_1.Get)('analysis/:userId'),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AiController.prototype, "analyzePerformance", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, plan_guard_1.PlanGuard),
    (0, plans_decorator_1.RequirePlan)('PRO'),
    (0, common_1.Post)('study-plan'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AiController.prototype, "generateStudyPlan", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, plan_guard_1.PlanGuard),
    (0, plans_decorator_1.RequirePlan)('PRO'),
    (0, common_1.Post)('flashcards'),
    __param(0, (0, common_1.Body)('topicId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AiController.prototype, "generateFlashcards", null);
exports.AiController = AiController = __decorate([
    (0, common_1.Controller)('ai'),
    __metadata("design:paramtypes", [ai_service_1.AiService])
], AiController);
//# sourceMappingURL=ai.controller.js.map