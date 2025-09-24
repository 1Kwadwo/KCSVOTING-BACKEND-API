import { I18nResolver } from 'nestjs-i18n';
export declare class QueryResolver implements I18nResolver {
    private options;
    constructor(options: string[]);
    resolve(context: any): string | Promise<string>;
}
export declare class HeaderResolver implements I18nResolver {
    private options;
    constructor(options: string[]);
    resolve(context: any): string | Promise<string>;
}
export declare class CookieResolver implements I18nResolver {
    private options;
    constructor(options: string[]);
    resolve(context: any): string | Promise<string>;
}
export declare class AppI18nModule {
}
