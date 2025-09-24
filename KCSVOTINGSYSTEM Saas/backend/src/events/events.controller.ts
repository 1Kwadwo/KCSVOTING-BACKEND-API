import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { EventsService } from './events.service';
import { QrCodeService } from '../qr-code/qr-code.service';
import { Event } from '../database/entities/event.entity';
import { Category } from '../database/entities/category.entity';
import { Candidate } from '../database/entities/candidate.entity';

@Controller('events')
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly qrCodeService: QrCodeService,
  ) {}

  @Get()
  async findAll(@Query('page') page: number = 1, @Query('limit') limit: number = 10) {
    return this.eventsService.findAll(page, limit);
  }

  @Get('active')
  async listActive() {
    return this.eventsService.listActive();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.eventsService.getById(id);
  }

  @Post()
  async create(@Body() createEventDto: Partial<Event>) {
    return this.eventsService.create(createEventDto);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateEventDto: Partial<Event>) {
    return this.eventsService.update(id, updateEventDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.eventsService.remove(id);
  }

  // Category endpoints
  @Post(':eventId/categories')
  async createCategory(@Param('eventId') eventId: string, @Body() createCategoryDto: Partial<Category>) {
    return this.eventsService.createCategory(eventId, createCategoryDto);
  }

  @Get(':eventId/categories')
  async getCategories(@Param('eventId') eventId: string) {
    return this.eventsService.getCategories(eventId);
  }

  // Candidate endpoints
  @Post('categories/:categoryId/candidates')
  async createCandidate(@Param('categoryId') categoryId: string, @Body() createCandidateDto: Partial<Candidate>) {
    return this.eventsService.createCandidate(categoryId, createCandidateDto);
  }

  @Get('categories/:categoryId/candidates')
  async getCandidates(@Param('categoryId') categoryId: string) {
    return this.eventsService.getCandidates(categoryId);
  }

  // QR Code endpoints
  @Get(':id/qr-code')
  async getEventQRCode(
    @Param('id') id: string,
    @Query('format') format: 'dataurl' | 'svg' | 'buffer' = 'dataurl',
    @Query('width') width?: number,
    @Query('margin') margin?: number,
    @Query('color') color?: string,
    @Query('expirationHours') expirationHours?: number,
  ) {
    const event = await this.eventsService.getById(id);
    if (!event) {
      throw new Error('Event not found');
    }

    const options: any = {};
    if (width) options.width = width;
    if (margin) options.margin = margin;
    if (color) {
      options.color = {
        dark: color,
        light: '#FFFFFF',
      };
    }

    // Set default expiration to 24 hours if not specified
    const expiration = expirationHours || 24;

    switch (format) {
      case 'svg':
        return {
          success: true,
          data: {
            qrCode: await this.qrCodeService.generateVotingQRCodeSVG(
              event.id,
              event.institutionId,
              event.slug,
              event.institution.slug,
              options,
              expiration
            ),
            event: {
              id: event.id,
              name: event.name,
              slug: event.slug,
              institutionSlug: event.institution.slug,
            },
            votingUrl: this.qrCodeService.generateVotingURL({
              eventId: event.id,
              institutionId: event.institutionId,
              eventSlug: event.slug,
              institutionSlug: event.institution.slug,
              timestamp: Date.now(),
            }),
          },
        };

      case 'buffer':
        const buffer = await this.qrCodeService.generateVotingQRCodeBuffer(
          event.id,
          event.institutionId,
          event.slug,
          event.institution.slug,
          options,
          expiration
        );
        return {
          success: true,
          data: {
            qrCode: buffer.toString('base64'),
            event: {
              id: event.id,
              name: event.name,
              slug: event.slug,
              institutionSlug: event.institution.slug,
            },
            votingUrl: this.qrCodeService.generateVotingURL({
              eventId: event.id,
              institutionId: event.institutionId,
              eventSlug: event.slug,
              institutionSlug: event.institution.slug,
              timestamp: Date.now(),
            }),
          },
        };

      default: // dataurl
        return {
          success: true,
          data: {
            qrCode: await this.qrCodeService.generateVotingQRCode(
              event.id,
              event.institutionId,
              event.slug,
              event.institution.slug,
              options,
              expiration
            ),
            event: {
              id: event.id,
              name: event.name,
              slug: event.slug,
              institutionSlug: event.institution.slug,
            },
            votingUrl: this.qrCodeService.generateVotingURL({
              eventId: event.id,
              institutionId: event.institutionId,
              eventSlug: event.slug,
              institutionSlug: event.institution.slug,
              timestamp: Date.now(),
            }),
          },
        };
    }
  }

  @Get(':eventId/categories/:categoryId/qr-code')
  async getCategoryQRCode(
    @Param('eventId') eventId: string,
    @Param('categoryId') categoryId: string,
    @Query('format') format: 'dataurl' | 'svg' | 'buffer' = 'dataurl',
    @Query('width') width?: number,
    @Query('margin') margin?: number,
    @Query('color') color?: string,
    @Query('expirationHours') expirationHours?: number,
  ) {
    const event = await this.eventsService.getById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    const options: any = {};
    if (width) options.width = width;
    if (margin) options.margin = margin;
    if (color) {
      options.color = {
        dark: color,
        light: '#FFFFFF',
      };
    }

    // Set default expiration to 24 hours if not specified
    const expiration = expirationHours || 24;

    const qrCode = await this.qrCodeService.generateCategoryQRCode(
      event.id,
      event.institutionId,
      event.slug,
      event.institution.slug,
      categoryId,
      options,
      expiration
    );

    return {
      success: true,
      data: {
        qrCode,
        event: {
          id: event.id,
          name: event.name,
          slug: event.slug,
          institutionSlug: event.institution.slug,
        },
        categoryId,
        votingUrl: this.qrCodeService.generateVotingURL({
          eventId: event.id,
          institutionId: event.institutionId,
          eventSlug: event.slug,
          institutionSlug: event.institution.slug,
          timestamp: Date.now(),
        }),
      },
    };
  }
}
