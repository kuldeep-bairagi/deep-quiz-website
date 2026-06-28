import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../../users/application/users.service';
import { JwtService } from '@nestjs/jwt';

// Mocking dependencies for Unit Testing
const mockUsersService = {
  findByEmail: jest.fn(),
  createUser: jest.fn(),
};

const mockJwtService = {
  sign: jest.fn(),
};

describe('AuthService Unit Tests', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Example test for critical path
  it('should return null if validation fails', async () => {
    mockUsersService.findByEmail.mockResolvedValue(null);
    const result = await service.validateUser('test@test.com', 'password');
    expect(result).toBeNull();
  });
});
