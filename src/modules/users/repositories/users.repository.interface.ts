import { Prisma, User } from 'generated/prisma/client';

export interface IUsersRepository {
  findAll(params?: {
    skip?: number;
    take?: number;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput;
  }): Promise<User[]>;
  count(where?: Prisma.UserWhereInput): Promise<number>;
  create(data: Prisma.UserCreateInput): Promise<User>;
  update(id: string, data: Prisma.UserUpdateInput): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  findActive(params?: { skip?: number; take?: number }): Promise<User[]>;
}

export const USER_REPOSITORY = Symbol('IUsersRepository');
