import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { InstitutionsService } from './institutions.service';
import { Institution } from '../database/entities/institution.entity';

@Controller('institutions')
export class InstitutionsController {
  constructor(private readonly institutionsService: InstitutionsService) {}

  @Get()
  async findAll(@Query('page') page: number = 1, @Query('limit') limit: number = 10) {
    return this.institutionsService.findAll(page, limit);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.institutionsService.findById(id);
  }

  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    return this.institutionsService.findBySlug(slug);
  }

  @Post()
  async create(@Body() createInstitutionDto: Partial<Institution>) {
    return this.institutionsService.create(createInstitutionDto);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateInstitutionDto: Partial<Institution>) {
    return this.institutionsService.update(id, updateInstitutionDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.institutionsService.remove(id);
  }
}
