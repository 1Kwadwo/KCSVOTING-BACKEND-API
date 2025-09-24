import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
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
export declare class UsersService {
    private readonly usersRepo;
    constructor(usersRepo: Repository<User>);
    findByEmail(email: string): Promise<User>;
    findById(id: string): Promise<User>;
    updateRefreshToken(userId: string, refreshToken: string): Promise<void>;
    create(data: CreateUserDto | Partial<User>): Promise<User>;
    updateVerificationStatus(userId: string, isVerified: boolean): Promise<void>;
    findAll(page?: number, limit?: number): Promise<{
        users: User[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    update(id: string, data: Partial<User>): Promise<User>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
export {};
