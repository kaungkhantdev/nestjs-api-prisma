import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UserResponseDto } from './dto/users.response.dto';
import { mockUser, mockAdmin } from '../../../test/fixtures/users.fixture';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: jest.Mocked<UsersService>;

  beforeEach(async () => {
    const mockUserService = {
      getUserById: jest.fn(),
      getAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: mockUserService }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    usersService = module.get(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── findAll ─────────────────────────────────────────────────────────────────

  describe('findAll', () => {
    const queryPagination = { page: 1, limit: 10 };

    it('should return paginated users transformed to DTOs', async () => {
      usersService.getAll.mockResolvedValue({
        items: [mockUser],
        page: 1,
        limit: 10,
        total: 1,
      });

      const result = await controller.findAll(queryPagination);

      expect(usersService.getAll).toHaveBeenCalledWith(1, 10);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.total).toBe(1);
      expect(result.items).toHaveLength(1);
      expect(result.items[0]).not.toHaveProperty('password');
      expect(result.items[0]).toHaveProperty('id', mockUser.id);
    });

    it('should return users with custom pagination', async () => {
      usersService.getAll.mockResolvedValue({
        items: [mockUser],
        page: 2,
        limit: 5,
        total: 1,
      });

      const result = await controller.findAll({ page: 2, limit: 5 });

      expect(usersService.getAll).toHaveBeenCalledWith(2, 5);
      expect(result.page).toBe(2);
      expect(result.limit).toBe(5);
    });

    it('should handle empty results', async () => {
      usersService.getAll.mockResolvedValue({
        items: [],
        page: 1,
        limit: 10,
        total: 0,
      });

      const result = await controller.findAll(queryPagination);

      expect(result.items).toEqual([]);
      expect(result.total).toBe(0);
    });

    it('should strip sensitive fields from returned items', async () => {
      usersService.getAll.mockResolvedValue({
        items: [mockUser],
        page: 1,
        limit: 10,
        total: 1,
      });

      const result = await controller.findAll(queryPagination);
      const expected = plainToInstance(UserResponseDto, [mockUser], {
        excludeExtraneousValues: true,
      });

      expect(result.items).toEqual(expected);
    });
  });

  // ─── findOne ─────────────────────────────────────────────────────────────────

  describe('findOne', () => {
    it('should return user by id without password', async () => {
      usersService.getUserById.mockResolvedValue(mockAdmin);

      const result = await controller.findOne(mockAdmin.id);

      expect(usersService.getUserById).toHaveBeenCalledWith(mockAdmin.id);
      expect(result).not.toHaveProperty('password');
      expect(result).toHaveProperty('id', mockAdmin.id);
    });

    it('should throw NotFoundException when user not found', async () => {
      usersService.getUserById.mockResolvedValue(null);

      await expect(controller.findOne('nonexistent-id')).rejects.toThrow(
        NotFoundException,
      );
      await expect(controller.findOne('nonexistent-id')).rejects.toThrow(
        'Not found user',
      );
    });
  });
});
