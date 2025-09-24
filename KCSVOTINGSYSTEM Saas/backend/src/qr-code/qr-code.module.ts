import { Module, forwardRef } from '@nestjs/common';
import { QrCodeService } from './qr-code.service';
import { QrCodeController } from './qr-code.controller';
// import { QrCodeI18nController } from './qr-code-i18n.controller';
import { EventsModule } from '../events/events.module';
// import { TranslationService } from '../i18n/i18n.service';
// import { SimpleI18nService } from '../i18n/simple-i18n.service';

@Module({
  imports: [forwardRef(() => EventsModule)],
  providers: [QrCodeService], // TranslationService, SimpleI18nService],
  controllers: [QrCodeController], // QrCodeI18nController],
  exports: [QrCodeService],
})
export class QrCodeModule {}
