import { Module } from '@nestjs/common';
import { I18nModule, I18nService, I18nResolver } from 'nestjs-i18n';
import { join } from 'path';
import { TranslationService } from './i18n.service';

// Language resolvers - declared before use
export class QueryResolver implements I18nResolver {
  constructor(private options: string[]) {}

  resolve(context: any): string | Promise<string> {
    const request = context.switchToHttp().getRequest();
    const lang = request.query[this.options[0]];
    return lang || 'en';
  }
}

export class HeaderResolver implements I18nResolver {
  constructor(private options: string[]) {}

  resolve(context: any): string | Promise<string> {
    const request = context.switchToHttp().getRequest();
    const lang = request.headers[this.options[0]];
    return lang || 'en';
  }
}

export class CookieResolver implements I18nResolver {
  constructor(private options: string[]) {}

  resolve(context: any): string | Promise<string> {
    const request = context.switchToHttp().getRequest();
    const lang = request.cookies[this.options[0]];
    return lang || 'en';
  }
}

@Module({
  imports: [
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: join(__dirname, 'i18n'),
        watch: true,
      },
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        { use: HeaderResolver, options: ['x-language'] },
        { use: CookieResolver, options: ['language'] },
      ],
    }),
  ],
  providers: [TranslationService],
  exports: [TranslationService],
})
export class AppI18nModule {}
