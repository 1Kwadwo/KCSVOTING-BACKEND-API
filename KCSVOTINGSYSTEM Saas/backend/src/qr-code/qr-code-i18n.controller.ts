import { Controller, Get, Post, Body, Param, Query, UseGuards, Req, Inject, forwardRef } from '@nestjs/common';
import { QrCodeService, QRCodeOptions } from './qr-code.service';
import { EventsService } from '../events/events.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../common/user-role.enum';
import { TranslationService } from '../i18n/i18n.service';

@Controller('qr-code')
export class QrCodeI18nController {
  constructor(
    private readonly qrCodeService: QrCodeService,
    @Inject(forwardRef(() => EventsService))
    private readonly eventsService: EventsService,
    private readonly translationService: TranslationService,
  ) {}

  /**
   * Generate QR code for an event with i18n support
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
      return this.translationService.getErrorResponse(
        'events.eventNotFound',
        null,
        {},
        lang
      );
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

    try {
      let qrCode: string;
      switch (format) {
        case 'svg':
          qrCode = await this.qrCodeService.generateVotingQRCodeSVG(
            event.id,
            event.institutionId,
            event.slug,
            event.institution.slug,
            options,
            expiration
          );
          break;
        case 'buffer':
          const buffer = await this.qrCodeService.generateVotingQRCodeBuffer(
            event.id,
            event.institutionId,
            event.slug,
            event.institution.slug,
            options,
            expiration
          );
          qrCode = buffer.toString('base64');
          break;
        default: // dataurl
          qrCode = await this.qrCodeService.generateVotingQRCode(
            event.id,
            event.institutionId,
            event.slug,
            event.institution.slug,
            options,
            expiration
          );
      }

      return this.translationService.getSuccessResponse(
        'qrCode.qrCodeGenerated',
        {
          qrCode,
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
          expirationHours: expiration,
          expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
        },
        {},
        lang
      );
    } catch (error) {
      return this.translationService.getErrorResponse(
        'qrCode.qrCodeFailed',
        null,
        { error: error.message },
        lang
      );
    }
  }

  /**
   * Generate QR code for a specific category with i18n support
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
    @Query('lang') lang?: string,
  ) {
    const event = await this.eventsService.getById(eventId);
    if (!event) {
      return this.translationService.getErrorResponse(
        'events.eventNotFound',
        null,
        {},
        lang
      );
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

    try {
      const qrCode = await this.qrCodeService.generateCategoryQRCode(
        event.id,
        event.institutionId,
        event.slug,
        event.institution.slug,
        categoryId,
        options,
        expiration
      );

      return this.translationService.getSuccessResponse(
        'qrCode.qrCodeGenerated',
        {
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
        {},
        lang
      );
    } catch (error) {
      return this.translationService.getErrorResponse(
        'qrCode.qrCodeFailed',
        null,
        { error: error.message },
        lang
      );
    }
  }

  /**
   * Validate QR code data with i18n support
   */
  @Post('validate')
  async validateQRCode(
    @Body('qrData') qrData: string,
    @Body('lang') lang?: string,
  ) {
    const parsedData = this.qrCodeService.parseAndValidateQRCode(qrData);
    
    if (!parsedData) {
      return this.translationService.getErrorResponse(
        'qrCode.qrCodeInvalid',
        null,
        {},
        lang
      );
    }

    // Check if QR code is expired
    if (this.qrCodeService.isExpired(parsedData)) {
      return this.translationService.getErrorResponse(
        'qrCode.qrCodeExpired',
        {
          remainingTime: 0,
          isExpired: true,
        },
        {},
        lang
      );
    }

    // Verify event still exists and is active
    const event = await this.eventsService.getById(parsedData.eventId);
    if (!event || !event.isActive) {
      return this.translationService.getErrorResponse(
        'events.eventNotFound',
        null,
        {},
        lang
      );
    }

    const remainingTime = this.qrCodeService.getRemainingTime(parsedData);

    return this.translationService.getSuccessResponse(
      'qrCode.qrCodeValid',
      {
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
        remainingTime: Math.round(remainingTime * 100) / 100,
        isExpired: false,
        expiresAt: parsedData.expiresAt ? new Date(parsedData.expiresAt).toISOString() : null,
      },
      {},
      lang
    );
  }

  /**
   * Get QR code for event by slug (public endpoint) with i18n support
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
    @Query('lang') lang?: string,
  ) {
    // Find event by institution slug and event slug
    const events = await this.eventsService.findAll(1, 1000);
    const event = events.events.find(
      (e: any) => e.institution.slug === institutionSlug && e.slug === eventSlug
    );

    if (!event) {
      return this.translationService.getErrorResponse(
        'events.eventNotFound',
        null,
        {},
        lang
      );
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

    try {
      let qrCode: string;
      switch (format) {
        case 'svg':
          qrCode = await this.qrCodeService.generateVotingQRCodeSVG(
            event.id,
            event.institutionId,
            event.slug,
            event.institution.slug,
            options,
            expiration
          );
          break;
        case 'buffer':
          const buffer = await this.qrCodeService.generateVotingQRCodeBuffer(
            event.id,
            event.institutionId,
            event.slug,
            event.institution.slug,
            options,
            expiration
          );
          qrCode = buffer.toString('base64');
          break;
        default: // dataurl
          qrCode = await this.qrCodeService.generateVotingQRCode(
            event.id,
            event.institutionId,
            event.slug,
            event.institution.slug,
            options,
            expiration
          );
      }

      return this.translationService.getSuccessResponse(
        'qrCode.qrCodeGenerated',
        {
          qrCode,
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
          expirationHours: expiration,
          expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
        },
        {},
        lang
      );
    } catch (error) {
      return this.translationService.getErrorResponse(
        'qrCode.qrCodeFailed',
        null,
        { error: error.message },
        lang
      );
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
        languages: this.translationService.getAvailableLanguages(),
        defaultLanguage: this.translationService.getDefaultLanguage(),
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
      const translation = this.translationService.translate(key, parsedArgs, lang);
      
      return {
        success: true,
        data: {
          key,
          translation,
          language: lang || this.translationService.getDefaultLanguage(),
        },
      };
    } catch (error) {
      return this.translationService.getErrorResponse(
        'errors.validationError',
        null,
        { error: error.message },
        lang
      );
    }
  }
}


