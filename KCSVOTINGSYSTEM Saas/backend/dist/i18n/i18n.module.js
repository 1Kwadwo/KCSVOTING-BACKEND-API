"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppI18nModule = exports.CookieResolver = exports.HeaderResolver = exports.QueryResolver = void 0;
const common_1 = require("@nestjs/common");
const nestjs_i18n_1 = require("nestjs-i18n");
const path_1 = require("path");
const i18n_service_1 = require("./i18n.service");
class QueryResolver {
    constructor(options) {
        this.options = options;
    }
    resolve(context) {
        const request = context.switchToHttp().getRequest();
        const lang = request.query[this.options[0]];
        return lang || 'en';
    }
}
exports.QueryResolver = QueryResolver;
class HeaderResolver {
    constructor(options) {
        this.options = options;
    }
    resolve(context) {
        const request = context.switchToHttp().getRequest();
        const lang = request.headers[this.options[0]];
        return lang || 'en';
    }
}
exports.HeaderResolver = HeaderResolver;
class CookieResolver {
    constructor(options) {
        this.options = options;
    }
    resolve(context) {
        const request = context.switchToHttp().getRequest();
        const lang = request.cookies[this.options[0]];
        return lang || 'en';
    }
}
exports.CookieResolver = CookieResolver;
let AppI18nModule = class AppI18nModule {
};
exports.AppI18nModule = AppI18nModule;
exports.AppI18nModule = AppI18nModule = __decorate([
    (0, common_1.Module)({
        imports: [
            nestjs_i18n_1.I18nModule.forRoot({
                fallbackLanguage: 'en',
                loaderOptions: {
                    path: (0, path_1.join)(__dirname, 'i18n'),
                    watch: true,
                },
                resolvers: [
                    { use: QueryResolver, options: ['lang'] },
                    { use: HeaderResolver, options: ['x-language'] },
                    { use: CookieResolver, options: ['language'] },
                ],
            }),
        ],
        providers: [i18n_service_1.TranslationService],
        exports: [i18n_service_1.TranslationService],
    })
], AppI18nModule);
//# sourceMappingURL=i18n.module.js.map