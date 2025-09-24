"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QrCodeService = void 0;
const common_1 = require("@nestjs/common");
const QRCode = __importStar(require("qrcode"));
const config_1 = require("@nestjs/config");
let QrCodeService = class QrCodeService {
    constructor(configService) {
        this.configService = configService;
    }
    async generateVotingQRCode(eventId, institutionId, eventSlug, institutionSlug, options = {}, expirationHours = 24) {
        const now = Date.now();
        const qrData = {
            eventId,
            institutionId,
            eventSlug,
            institutionSlug,
            timestamp: now,
            expiresAt: now + (expirationHours * 60 * 60 * 1000),
        };
        const signature = this.generateSignature(qrData);
        qrData.signature = signature;
        const qrString = JSON.stringify(qrData);
        const defaultOptions = {
            width: 300,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF',
            },
            errorCorrectionLevel: 'M',
        };
        const finalOptions = { ...defaultOptions, ...options };
        try {
            const qrCodeDataURL = await QRCode.toDataURL(qrString, finalOptions);
            return qrCodeDataURL;
        }
        catch (error) {
            throw new Error(`Failed to generate QR code: ${error.message}`);
        }
    }
    async generateVotingQRCodeSVG(eventId, institutionId, eventSlug, institutionSlug, options = {}, expirationHours = 24) {
        const now = Date.now();
        const qrData = {
            eventId,
            institutionId,
            eventSlug,
            institutionSlug,
            timestamp: now,
            expiresAt: now + (expirationHours * 60 * 60 * 1000),
        };
        const signature = this.generateSignature(qrData);
        qrData.signature = signature;
        const qrString = JSON.stringify(qrData);
        const defaultOptions = {
            width: 300,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF',
            },
            errorCorrectionLevel: 'M',
        };
        const finalOptions = { ...defaultOptions, ...options };
        try {
            const qrCodeSVG = await QRCode.toString(qrString, {
                type: 'svg',
                ...finalOptions
            });
            return qrCodeSVG;
        }
        catch (error) {
            throw new Error(`Failed to generate QR code SVG: ${error.message}`);
        }
    }
    async generateVotingQRCodeBuffer(eventId, institutionId, eventSlug, institutionSlug, options = {}, expirationHours = 24) {
        const now = Date.now();
        const qrData = {
            eventId,
            institutionId,
            eventSlug,
            institutionSlug,
            timestamp: now,
            expiresAt: now + (expirationHours * 60 * 60 * 1000),
        };
        const signature = this.generateSignature(qrData);
        qrData.signature = signature;
        const qrString = JSON.stringify(qrData);
        const defaultOptions = {
            width: 300,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF',
            },
            errorCorrectionLevel: 'M',
        };
        const finalOptions = { ...defaultOptions, ...options };
        try {
            const qrCodeBuffer = await QRCode.toBuffer(qrString, finalOptions);
            return qrCodeBuffer;
        }
        catch (error) {
            throw new Error(`Failed to generate QR code buffer: ${error.message}`);
        }
    }
    validateQRCodeData(qrData) {
        try {
            if (!qrData.eventId || !qrData.institutionId || !qrData.eventSlug || !qrData.institutionSlug) {
                return false;
            }
            const now = Date.now();
            if (qrData.expiresAt && now > qrData.expiresAt) {
                return false;
            }
            if (!qrData.expiresAt) {
                const qrTimestamp = qrData.timestamp;
                const maxAge = 24 * 60 * 60 * 1000;
                if (now - qrTimestamp > maxAge) {
                    return false;
                }
            }
            if (qrData.signature) {
                const expectedSignature = this.generateSignature(qrData);
                return qrData.signature === expectedSignature;
            }
            return true;
        }
        catch (error) {
            return false;
        }
    }
    parseAndValidateQRCode(qrString) {
        try {
            const qrData = JSON.parse(qrString);
            if (this.validateQRCodeData(qrData)) {
                return qrData;
            }
            return null;
        }
        catch (error) {
            return null;
        }
    }
    getRemainingTime(qrData) {
        if (!qrData.expiresAt) {
            const now = Date.now();
            const qrTimestamp = qrData.timestamp;
            const maxAge = 24 * 60 * 60 * 1000;
            const remaining = maxAge - (now - qrTimestamp);
            return Math.max(0, remaining / (60 * 60 * 1000));
        }
        const now = Date.now();
        const remaining = qrData.expiresAt - now;
        return Math.max(0, remaining / (60 * 60 * 1000));
    }
    isExpired(qrData) {
        if (!qrData.expiresAt) {
            const now = Date.now();
            const qrTimestamp = qrData.timestamp;
            const maxAge = 24 * 60 * 60 * 1000;
            return (now - qrTimestamp) > maxAge;
        }
        return Date.now() > qrData.expiresAt;
    }
    generateSignature(qrData) {
        const secret = this.configService.get('QR_CODE_SECRET') || 'default-qr-secret';
        const dataString = `${qrData.eventId}-${qrData.institutionId}-${qrData.timestamp}`;
        const crypto = require('crypto');
        return crypto
            .createHmac('sha256', secret)
            .update(dataString)
            .digest('hex')
            .substring(0, 16);
    }
    generateVotingURL(qrData) {
        const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
        return `${frontendUrl}/vote/${qrData.institutionSlug}/${qrData.eventSlug}`;
    }
    async generateCategoryQRCode(eventId, institutionId, eventSlug, institutionSlug, categoryId, options = {}, expirationHours = 24) {
        const now = Date.now();
        const qrData = {
            eventId,
            institutionId,
            eventSlug,
            institutionSlug,
            timestamp: now,
            expiresAt: now + (expirationHours * 60 * 60 * 1000),
        };
        const signature = this.generateSignature(qrData);
        const qrString = JSON.stringify({ ...qrData, signature });
        const defaultOptions = {
            width: 300,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF',
            },
            errorCorrectionLevel: 'M',
        };
        const finalOptions = { ...defaultOptions, ...options };
        try {
            const qrCodeDataURL = await QRCode.toDataURL(qrString, finalOptions);
            return qrCodeDataURL;
        }
        catch (error) {
            throw new Error(`Failed to generate category QR code: ${error.message}`);
        }
    }
};
exports.QrCodeService = QrCodeService;
exports.QrCodeService = QrCodeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], QrCodeService);
//# sourceMappingURL=qr-code.service.js.map