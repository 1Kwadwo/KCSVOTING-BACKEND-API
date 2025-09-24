import { Test, TestingModule } from '@nestjs/testing';
import { QrCodeController } from './qr-code.controller';
import { QrCodeService } from './qr-code.service';
import { EventsService } from '../events/events.service';
import { ConfigService } from '@nestjs/config';

describe('QrCodeController', () => {
  let controller: QrCodeController;
  let qrCodeService: QrCodeService;
  let eventsService: EventsService;

  const mockEvent = {
    id: 'test-event-id',
    institutionId: 'test-institution-id',
    slug: 'test-event',
    institution: {
      slug: 'test-institution',
    },
    name: 'Test Event',
    isActive: true,
  };

  const mockEventsService = {
    getById: jest.fn(),
    findAll: jest.fn(),
  };

  const mockQrCodeService = {
    generateVotingQRCode: jest.fn(),
    generateVotingQRCodeSVG: jest.fn(),
    generateVotingQRCodeBuffer: jest.fn(),
    generateCategoryQRCode: jest.fn(),
    parseAndValidateQRCode: jest.fn(),
    generateVotingURL: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [QrCodeController],
      providers: [
        {
          provide: QrCodeService,
          useValue: mockQrCodeService,
        },
        {
          provide: EventsService,
          useValue: mockEventsService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    controller = module.get<QrCodeController>(QrCodeController);
    qrCodeService = module.get<QrCodeService>(QrCodeService);
    eventsService = module.get<EventsService>(EventsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('generateEventQRCode', () => {
    it('should generate QR code for an event', async () => {
      mockEventsService.getById.mockResolvedValue(mockEvent);
      mockQrCodeService.generateVotingQRCode.mockResolvedValue('data:image/png;base64,test-qr-code');
      mockQrCodeService.generateVotingURL.mockReturnValue('http://localhost:3000/vote/test-institution/test-event');

      const result = await controller.generateEventQRCode('test-event-id');

      expect(result.success).toBe(true);
      expect(result.data.qrCode).toBe('data:image/png;base64,test-qr-code');
      expect(result.data.event.id).toBe('test-event-id');
      expect(mockQrCodeService.generateVotingQRCode).toHaveBeenCalledWith(
        'test-event-id',
        'test-institution-id',
        'test-event',
        'test-institution',
        {}
      );
    });

    it('should throw error if event not found', async () => {
      mockEventsService.getById.mockResolvedValue(null);

      await expect(controller.generateEventQRCode('non-existent-id')).rejects.toThrow('Event not found');
    });
  });

  describe('validateQRCode', () => {
    it('should validate valid QR code data', async () => {
      const validQRData = {
        eventId: 'test-event-id',
        institutionId: 'test-institution-id',
        eventSlug: 'test-event',
        institutionSlug: 'test-institution',
        timestamp: Date.now(),
      };

      mockQrCodeService.parseAndValidateQRCode.mockReturnValue(validQRData);
      mockEventsService.getById.mockResolvedValue(mockEvent);
      mockQrCodeService.generateVotingURL.mockReturnValue('http://localhost:3000/vote/test-institution/test-event');

      const result = await controller.validateQRCode(JSON.stringify(validQRData));

      expect(result.success).toBe(true);
      expect(result.data.event.id).toBe('test-event-id');
    });

    it('should return error for invalid QR code data', async () => {
      mockQrCodeService.parseAndValidateQRCode.mockReturnValue(null);

      const result = await controller.validateQRCode('invalid-qr-data');

      expect(result.success).toBe(false);
      expect(result.message).toBe('Invalid QR code data');
    });
  });
});

