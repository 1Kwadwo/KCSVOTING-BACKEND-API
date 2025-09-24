import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Institution } from '../database/entities/institution.entity';
import { notDeleted } from '../common/orm.utils';

@Injectable()
export class InstitutionsService {
  constructor(
    @InjectRepository(Institution)
    private readonly institutionsRepo: Repository<Institution>
  ) {}

  async findAll(page: number = 1, limit: number = 10) {
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    
    const [institutions, total] = await this.institutionsRepo.findAndCount({
      where: notDeleted({}),
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      order: { createdAt: 'DESC' }
    });

    return {
      institutions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findById(id: string) {
    const institution = await this.institutionsRepo.findOne({ 
      where: notDeleted({ id }) 
    });
    
    if (!institution) {
      throw new NotFoundException('Institution not found');
    }
    
    return institution;
  }

  async findBySlug(slug: string) {
    const institution = await this.institutionsRepo.findOne({ 
      where: notDeleted({ slug }) 
    });
    
    if (!institution) {
      throw new NotFoundException('Institution not found');
    }
    
    return institution;
  }

  async create(data: Partial<Institution>) {
    const institution = this.institutionsRepo.create(data);
    return this.institutionsRepo.save(institution);
  }

  async update(id: string, data: Partial<Institution>) {
    await this.institutionsRepo.update({ id }, data);
    return this.findById(id);
  }

  async remove(id: string) {
    // Soft delete
    await this.institutionsRepo.update({ id }, { isDeleted: true });
    return { message: 'Institution deleted successfully' };
  }
}
