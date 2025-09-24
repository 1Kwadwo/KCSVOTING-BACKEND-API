import { Controller, Get, Post, Body, Param, Query, UseGuards, Req, Inject, forwardRef } from '@nestjs/common';
import { QrCodeService, QRCodeOptions } from './qr-code.service';
import { EventsService } from '../events/events.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../common/user-role.enum';
// import { SimpleI18nService } from '../i18n/simple-i18n.service';

@Controller('qr-code')
export class QrCodeController {
  constructor(
    private readonly qrCodeService: QrCodeService,
    @Inject(forwardRef(() => EventsService))
    private readonly eventsService: EventsService,
    // private readonly translationService: SimpleI18nService,
  ) {}

  /**
   * Generate QR code for an event
   */
  @Get('event/:eventId')
  async generateEventQRCode(
    @Param('eventId') eventId: string,
    @Query('format') format: 'dataurl' | 'svg' | 'buffer' = 'dataurl',
    @Query('width') width?: number,
    @Query('margin') margin?: number,
    @Query('color') color?: string,
    @Query('expirationHours') expirationHours?: number,
    @Query('lang') lang?: string,
  ) {
    const event = await this.eventsService.getById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    const options: QRCodeOptions = {};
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
              expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
            }),
            expirationHours: expiration,
            expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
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
              expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
            }),
            expirationHours: expiration,
            expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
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
              expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
            }),
            expirationHours: expiration,
            expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
          },
        };
    }
  }

  /**
   * Generate QR code for a specific category
   */
  @Get('event/:eventId/category/:categoryId')
  async generateCategoryQRCode(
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

    const options: QRCodeOptions = {};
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
        expirationHours: expiration,
        expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
      },
    };
  }

  /**
   * Validate QR code data
   */
  @Post('validate')
  async validateQRCode(@Body('qrData') qrData: string) {
    const parsedData = this.qrCodeService.parseAndValidateQRCode(qrData);
    
    if (!parsedData) {
      return {
        success: false,
        message: 'Invalid QR code data',
        data: null,
      };
    }

    // Check if QR code is expired
    if (this.qrCodeService.isExpired(parsedData)) {
      return {
        success: false,
        message: 'QR code has expired',
        data: {
          remainingTime: 0,
          isExpired: true,
        },
      };
    }

    // Verify event still exists and is active
    const event = await this.eventsService.getById(parsedData.eventId);
    if (!event || !event.isActive) {
      return {
        success: false,
        message: 'Event not found or inactive',
        data: null,
      };
    }

    const remainingTime = this.qrCodeService.getRemainingTime(parsedData);

    return {
      success: true,
      message: 'QR code is valid',
      data: {
        event: {
          id: event.id,
          name: event.name,
          slug: event.slug,
          institutionSlug: event.institution.slug,
          isActive: event.isActive,
          startsAt: event.startsAt,
          endsAt: event.endsAt,
        },
        votingUrl: this.qrCodeService.generateVotingURL(parsedData),
        remainingTime: Math.round(remainingTime * 100) / 100, // Round to 2 decimal places
        isExpired: false,
        expiresAt: parsedData.expiresAt ? new Date(parsedData.expiresAt).toISOString() : null,
      },
    };
  }

  /**
   * Get QR code for event by slug (public endpoint)
   */
  @Get('public/:institutionSlug/:eventSlug')
  async getPublicEventQRCode(
    @Param('institutionSlug') institutionSlug: string,
    @Param('eventSlug') eventSlug: string,
    @Query('format') format: 'dataurl' | 'svg' | 'buffer' = 'dataurl',
    @Query('width') width?: number,
    @Query('margin') margin?: number,
    @Query('color') color?: string,
    @Query('expirationHours') expirationHours?: number,
  ) {
    // Find event by institution slug and event slug
    const events = await this.eventsService.findAll(1, 1000);
    const event = events.events.find(
      (e: any) => e.institution.slug === institutionSlug && e.slug === eventSlug
    );

    if (!event) {
      throw new Error('Event not found');
    }

    const options: QRCodeOptions = {};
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
              expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
            }),
            expirationHours: expiration,
            expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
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
              expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
            }),
            expirationHours: expiration,
            expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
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
              expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
            }),
            expirationHours: expiration,
            expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
          },
        };
    }
  }

  /**
   * Get available languages
   */
  @Get('languages')
  getAvailableLanguages() {
    return {
      success: true,
      data: {
        languages: ['en'], // this.translationService.getAvailableLanguages(),
        defaultLanguage: 'en', // this.translationService.getDefaultLanguage(),
      },
    };
  }

  /**
   * Get translation for a specific key
   */
  @Get('translate/:key')
  getTranslation(
    @Param('key') key: string,
    @Query('lang') lang?: string,
    @Query('args') args?: string,
  ) {
    try {
      const parsedArgs = args ? JSON.parse(args) : {};
      const translation = `Translation for ${key}`; // this.translationService.translate(key, parsedArgs, lang);
      
      return {
        success: true,
        data: {
          key,
          translation,
          language: lang || 'en', // this.translationService.getDefaultLanguage(),
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Validation error',
        error: error.message,
      }; // this.translationService.getErrorResponse(
        // 'errors.validationError',
        // null,
        // { error: error.message },
        // lang
      // );
    }
  }
}