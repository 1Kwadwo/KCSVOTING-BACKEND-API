import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../database/entities/user.entity';
import { notDeleted } from '../common/orm.utils';
import { UserRole } from '../common/user-role.enum';

interface CreateUserDto {
  fullName: string;
  email: string;
  password: string;
  role?: UserRole;
  institutionId?: string | null;
  phoneNumber?: string | null;
  isVerified?: boolean;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>
  ) {}

  findByEmail(email: string) {
    return this.usersRepo.findOne({ where: notDeleted({ email }) });
  }

  findById(id: string) {
    return this.usersRepo.findOne({ where: notDeleted({ id }) });
  }

  async updateRefreshToken(userId: string, refreshToken: string) {
    await this.usersRepo.update({ id: userId }, { refreshTokenHash: refreshToken });
  }

  async create(data: CreateUserDto | Partial<User>) {
    // Check if user already exists
    if (data.email) {
      const existing = await this.findByEmail(data.email);
      if (existing) {
        throw new ConflictException('Email already exists');
      }
    }

    let userData: Partial<User>;

    // Handle CreateUserDto with password
    if ('password' in data) {
      const createData = data as CreateUserDto;
      const passwordHash = await bcrypt.hash(createData.password, 10);
      
      userData = {
        fullName: createData.fullName,
        email: createData.email,
        passwordHash,
        role: createData.role || UserRole.VOTER,
        institutionId: createData.institutionId || null,
        phoneNumber: createData.phoneNumber || null,
        isVerified: createData.isVerified !== undefined ? createData.isVerified : false,
        isDeleted: false
      };
    } else {
      // Handle Partial<User> without password
      userData = {
        ...data,
        role: data.role || UserRole.VOTER,
        isVerified: data.isVerified !== undefined ? data.isVerified : false,
        isDeleted: false
      };
    }

    const user = this.usersRepo.create(userData);
    return this.usersRepo.save(user);
  }

  async updateVerificationStatus(userId: string, isVerified: boolean) {
    await this.usersRepo.update({ id: userId }, { isVerified });
  }

  async findAll(page: number = 1, limit: number = 10) {
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    
    const [users, total] = await this.usersRepo.findAndCount({
      where: notDeleted({}),
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      order: { createdAt: 'DESC' }
    });

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async update(id: string, data: Partial<User>) {
    await this.usersRepo.update({ id }, data);
    return this.findById(id);
  }

  async remove(id: string) {
    // Soft delete
    await this.usersRepo.update({ id }, { isDeleted: true });
    return { message: 'User deleted successfully' };
  }
}

