import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../database/entities/event.entity';
import { Category } from '../database/entities/category.entity';
import { Candidate } from '../database/entities/candidate.entity';
import { notDeleted, activeAndNotDeleted } from '../common/orm.utils';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private readonly eventsRepo: Repository<Event>,
    @InjectRepository(Category)
    private readonly categoriesRepo: Repository<Category>,
    @InjectRepository(Candidate)
    private readonly candidatesRepo: Repository<Candidate>
  ) {}

  async listActive() {
    return this.eventsRepo.find({ 
      where: activeAndNotDeleted({}),
      relations: ['institution', 'categories', 'categories.candidates'],
      order: { createdAt: 'DESC' }
    });
  }

  async getById(id: string) {
    const event = await this.eventsRepo.findOne({ 
      where: notDeleted({ id }),
      relations: ['institution', 'categories', 'categories.candidates']
    });
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    
    return event;
  }

  async findAll(page: number = 1, limit: number = 10) {
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    
    const [events, total] = await this.eventsRepo.findAndCount({
      where: notDeleted({}),
      relations: ['institution'],
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      order: { createdAt: 'DESC' }
    });

    return {
      events,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async create(data: Partial<Event>) {
    const event = this.eventsRepo.create(data);
    return this.eventsRepo.save(event);
  }

  async update(id: string, data: Partial<Event>) {
    await this.eventsRepo.update({ id }, data);
    return this.getById(id);
  }

  async remove(id: string) {
    // Soft delete
    await this.eventsRepo.update({ id }, { isDeleted: true });
    return { message: 'Event deleted successfully' };
  }

  // Category methods
  async createCategory(eventId: string, data: Partial<Category>) {
    const category = this.categoriesRepo.create({
      ...data,
      eventId
    });
    return this.categoriesRepo.save(category);
  }

  async getCategories(eventId: string) {
    return this.categoriesRepo.find({
      where: notDeleted({ eventId }),
      relations: ['candidates'],
      order: { createdAt: 'ASC' }
    });
  }

  // Candidate methods
  async createCandidate(categoryId: string, data: Partial<Candidate>) {
    const candidate = this.candidatesRepo.create({
      ...data,
      categoryId
    });
    return this.candidatesRepo.save(candidate);
  }

  async getCandidates(categoryId: string) {
    return this.candidatesRepo.find({
      where: notDeleted({ categoryId }),
      order: { createdAt: 'ASC' }
    });
  }
}
