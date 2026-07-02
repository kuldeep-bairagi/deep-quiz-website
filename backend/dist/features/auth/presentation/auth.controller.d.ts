import { AuthService } from '../application/auth.service';
import { LoginDto, RegisterDto } from '../application/dto/auth.dto';
import { UsersService } from '../../users/application/users.service';
export declare class AuthController {
    private authService;
    private usersService;
    constructor(authService: AuthService, usersService: UsersService);
    register(dto: RegisterDto): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            firstName: any;
            lastName: any;
            role: any;
        };
    }>;
    login(dto: LoginDto): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            firstName: any;
            lastName: any;
            role: any;
        };
    }>;
    me(req: any): Promise<{
        profile: {
            id: string;
            avatar: string | null;
            bio: string | null;
            totalScore: number;
            xp: number;
            level: number;
            coins: number;
            streakCount: number;
            lastLogin: Date | null;
            country: string | null;
            state: string | null;
            college: string | null;
            userId: string;
        } | null;
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
    } | null>;
}
