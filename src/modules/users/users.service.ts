import { Inject, Injectable } from '@nestjs/common';
import { User } from 'generated/prisma/client';
import * as bcrypt from 'bcrypt';
import {
  IUsersRepository,
  USER_REPOSITORY,
} from './repositories/users.repository.interface';
import { PaginationResult } from '@/common/interfaces/response.interface';
import { CreateUserDto } from './dto/users.dto';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly usersRepository: IUsersRepository,
  ) {}

  async getUserByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }

  async getUserById(id: string): Promise<User | null> {
    return this.usersRepository.findById(id);
  }

  async getUserByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findByUsername(username);
  }

  async createUser(data: CreateUserDto): Promise<User> {
    const existing =
      data.email && (await this.usersRepository.findByEmail(data.email));
    if (existing) {
      throw new Error('User already exists');
    }

    return this.usersRepository.create({
      email: data.email,
      username: data.username,
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
    });
  }

  async getAll(page: number, limit: number): Promise<PaginationResult<User>> {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.usersRepository.findAll({ skip, take: limit }),
      this.usersRepository.count(),
    ]);
    return { items, page, limit, total };
  }

  async setRefreshTokenHash(
    userId: string,
    refreshTokenHash: string,
  ): Promise<void> {
    const hash = await bcrypt.hash(refreshTokenHash, 10);
    await this.usersRepository.update(userId, { refreshTokenHash: hash });
  }

  async clearRefreshTokenHash(userId: string): Promise<void> {
    await this.usersRepository.update(userId, { refreshTokenHash: null });
  }
}
