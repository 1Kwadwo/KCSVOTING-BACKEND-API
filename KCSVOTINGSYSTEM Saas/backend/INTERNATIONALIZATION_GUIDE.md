# 🌍 Internationalization (i18n) Guide

## Overview

The KCS Voting System now supports multi-language functionality with comprehensive internationalization (i18n) for both backend and frontend. This allows your voting system to serve users in their preferred language, making it accessible to a global audience.

## 🎯 **Backend vs Frontend i18n**

### **Backend i18n is for:**

- ✅ **API responses** (error messages, success messages)
- ✅ **Email templates** (notifications, confirmations)
- ✅ **SMS messages** (OTP, alerts)
- ✅ **Database content** (event descriptions, candidate bios)
- ✅ **Validation messages** (form errors, business logic)

### **Frontend i18n is for:**

- ✅ **UI elements** (buttons, labels, navigation)
- ✅ **User interface text** (forms, menus, dialogs)
- ✅ **Client-side validation messages**
- ✅ **Dynamic content display**

## 🚀 **Supported Languages**

Currently supported languages:

- 🇺🇸 **English (en)** - Default
- 🇪🇸 **Spanish (es)** - Español
- 🇫🇷 **French (fr)** - Français

## 📁 **File Structure**

```
backend/src/i18n/
├── i18n.module.ts          # i18n configuration
├── i18n.service.ts         # Translation service
└── i18n/
    ├── en.json            # English translations
    ├── es.json            # Spanish translations
    └── fr.json            # French translations
```

## 🔧 **Backend Implementation**

### 1. **Translation Service**

The `TranslationService` provides methods to get translated messages:

```typescript
// Get any translation
this.translationService.translate("auth.loginSuccess", {}, "es");

// Get specific category translations
this.translationService.getAuthMessage("loginSuccess", {}, "es");
this.translationService.getEventMessage("eventCreated", {}, "fr");
this.translationService.getQRCodeMessage("qrCodeGenerated", {}, "en");

// Get success/error responses
this.translationService.getSuccessResponse(
  "events.eventCreated",
  data,
  {},
  "es"
);
this.translationService.getErrorResponse(
  "events.eventNotFound",
  null,
  {},
  "fr"
);
```

### 2. **Language Detection**

The system automatically detects language from:

1. **Query parameter**: `?lang=es`
2. **Header**: `x-language: fr`
3. **Cookie**: `language=en`
4. **Default fallback**: English

### 3. **API Endpoints with i18n**

#### **QR Code Endpoints**

```http
# Generate QR code with Spanish messages
GET /api/qr-code/event/123?lang=es&expirationHours=720

# Validate QR code with French messages
POST /api/qr-code/validate
Content-Type: application/json
{
  "qrData": "...",
  "lang": "fr"
}

# Get available languages
GET /api/qr-code/languages

# Get specific translation
GET /api/qr-code/translate/qrCode.qrCodeGenerated?lang=es&args={"hours":24}
```

#### **Response Examples**

**English Response:**

```json
{
  "success": true,
  "message": "QR Code generated successfully",
  "data": { ... }
}
```

**Spanish Response:**

```json
{
  "success": true,
  "message": "Código QR generado exitosamente",
  "data": { ... }
}
```

**French Response:**

```json
{
  "success": true,
  "message": "Code QR généré avec succès",
  "data": { ... }
}
```

## 🎨 **Frontend Implementation**

### 1. **Language Detection**

```javascript
// Get user's preferred language
function getPreferredLanguage() {
  return (
    localStorage.getItem("preferredLanguage") ||
    navigator.language.split("-")[0] ||
    "en"
  );
}

// Set language preference
function setLanguage(lang) {
  localStorage.setItem("preferredLanguage", lang);
  loadTranslations(lang);
}
```

### 2. **Dynamic Translation Loading**

```javascript
// Load translations from backend
async function loadTranslations(lang = "en") {
  const translations = {};

  const keys = [
    "common.success",
    "common.error",
    "auth.login",
    "events.eventCreated",
    "qrCode.qrCodeGenerated",
  ];

  for (const key of keys) {
    try {
      const response = await fetch(
        `/api/qr-code/translate/${key}?lang=${lang}`
      );
      const data = await response.json();
      if (data.success) {
        translations[key] = data.data.translation;
      }
    } catch (error) {
      console.error("Translation loading failed:", error);
    }
  }

  return translations;
}
```

### 3. **Translation Helper Functions**

```javascript
// Simple translation function
function t(key, args = {}, lang = getPreferredLanguage()) {
  const translation = translations[key] || key;

  // Replace placeholders
  return translation.replace(/\{(\w+)\}/g, (match, placeholder) => {
    return args[placeholder] || match;
  });
}

// Usage
const message = t("qrCode.qrCodeExpiresIn", { hours: 24 }, "es");
// Returns: "El código QR expira en 24 horas"
```

### 4. **React/Vue/Angular Integration**

#### **React Example**

```jsx
import { useState, useEffect } from "react";

function VotingComponent() {
  const [language, setLanguage] = useState("en");
  const [translations, setTranslations] = useState({});

  useEffect(() => {
    loadTranslations(language).then(setTranslations);
  }, [language]);

  const t = (key, args = {}) => {
    const translation = translations[key] || key;
    return translation.replace(
      /\{(\w+)\}/g,
      (match, placeholder) => args[placeholder] || match
    );
  };

  return (
    <div>
      <h1>{t("voting.vote")}</h1>
      <button onClick={() => setLanguage("es")}>{t("common.spanish")}</button>
    </div>
  );
}
```

#### **Vue Example**

```vue
<template>
  <div>
    <h1>{{ t("voting.vote") }}</h1>
    <button @click="setLanguage('fr')">
      {{ t("common.french") }}
    </button>
  </div>
</template>

<script>
export default {
  data() {
    return {
      language: "en",
      translations: {},
    };
  },
  methods: {
    async loadTranslations(lang) {
      // Load translations logic
    },
    t(key, args = {}) {
      const translation = this.translations[key] || key;
      return translation.replace(
        /\{(\w+)\}/g,
        (match, placeholder) => args[placeholder] || match
      );
    },
  },
};
</script>
```

## 📝 **Translation File Structure**

### **English (en.json)**

```json
{
  "common": {
    "success": "Success",
    "error": "Error",
    "loading": "Loading..."
  },
  "auth": {
    "login": "Login",
    "loginSuccess": "Login successful"
  },
  "events": {
    "event": "Event",
    "eventCreated": "Event created successfully"
  },
  "qrCode": {
    "qrCode": "QR Code",
    "qrCodeGenerated": "QR Code generated successfully",
    "qrCodeExpiresIn": "QR Code expires in {hours} hours"
  }
}
```

### **Spanish (es.json)**

```json
{
  "common": {
    "success": "Éxito",
    "error": "Error",
    "loading": "Cargando..."
  },
  "auth": {
    "login": "Iniciar Sesión",
    "loginSuccess": "Inicio de sesión exitoso"
  },
  "events": {
    "event": "Evento",
    "eventCreated": "Evento creado exitosamente"
  },
  "qrCode": {
    "qrCode": "Código QR",
    "qrCodeGenerated": "Código QR generado exitosamente",
    "qrCodeExpiresIn": "El código QR expira en {hours} horas"
  }
}
```

## 🔌 **API Integration Examples**

### 1. **Generate QR Code with Language**

```javascript
async function generateQRCode(eventId, language = "en") {
  const response = await fetch(
    `/api/qr-code/event/${eventId}?lang=${language}&expirationHours=720`
  );
  const data = await response.json();

  if (data.success) {
    // data.message will be in the requested language
    console.log(data.message); // "QR Code generated successfully" (EN)
    // or "Código QR generado exitosamente" (ES)
    // or "Code QR généré avec succès" (FR)
    return data.data.qrCode;
  } else {
    console.log(data.message); // Error message in requested language
  }
}
```

### 2. **Validate QR Code with Language**

```javascript
async function validateQRCode(qrData, language = "en") {
  const response = await fetch("/api/qr-code/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ qrData, lang: language }),
  });

  const data = await response.json();

  if (data.success) {
    console.log(data.message); // "QR Code is valid" (EN)
    // or "El código QR es válido" (ES)
    // or "Le code QR est valide" (FR)
    return data.data;
  } else {
    console.log(data.message); // Error message in requested language
  }
}
```

### 3. **Get Translation Dynamically**

```javascript
async function getTranslation(key, language = "en", args = {}) {
  const response = await fetch(
    `/api/qr-code/translate/${key}?lang=${language}&args=${encodeURIComponent(JSON.stringify(args))}`
  );
  const data = await response.json();

  if (data.success) {
    return data.data.translation;
  }
  return key; // Fallback to key if translation fails
}

// Usage
const message = await getTranslation("qrCode.qrCodeExpiresIn", "es", {
  hours: 24,
});
console.log(message); // "El código QR expira en 24 horas"
```

## 🎮 **Testing the i18n Features**

### 1. **Demo Page**

Visit the demo page to test all i18n features:

```
http://localhost:8080/i18n-demo.html
```

### 2. **API Testing**

```bash
# Test with English
curl "http://localhost:3000/api/qr-code/event/123?lang=en"

# Test with Spanish
curl "http://localhost:3000/api/qr-code/event/123?lang=es"

# Test with French
curl "http://localhost:3000/api/qr-code/event/123?lang=fr"

# Get available languages
curl "http://localhost:3000/api/qr-code/languages"

# Get specific translation
curl "http://localhost:3000/api/qr-code/translate/qrCode.qrCodeGenerated?lang=es"
```

## 🔧 **Adding New Languages**

### 1. **Create Translation File**

Create a new file `backend/src/i18n/i18n/[lang].json`:

```json
{
  "common": {
    "success": "Succès",
    "error": "Erreur"
  },
  "auth": {
    "login": "Connexion"
  }
}
```

### 2. **Update Translation Service**

Add the new language to `getAvailableLanguages()`:

```typescript
getAvailableLanguages(): string[] {
  return ['en', 'es', 'fr', 'de']; // Add 'de' for German
}
```

### 3. **Update Frontend**

Add language option to your UI:

```html
<select onchange="setLanguage(this.value)">
  <option value="en">English</option>
  <option value="es">Español</option>
  <option value="fr">Français</option>
  <option value="de">Deutsch</option>
</select>
```

## 🎯 **Best Practices**

### 1. **Translation Keys**

- Use descriptive, hierarchical keys: `auth.loginSuccess`
- Keep keys consistent across languages
- Use placeholders for dynamic content: `{hours}`, `{name}`

### 2. **Error Handling**

- Always provide fallback to English
- Log translation failures for debugging
- Handle missing translations gracefully

### 3. **Performance**

- Cache translations on the frontend
- Load only necessary translations
- Use lazy loading for large translation files

### 4. **Testing**

- Test all supported languages
- Verify placeholder replacement
- Check for missing translations

## 🚀 **Deployment Considerations**

### 1. **Environment Variables**

```bash
# Default language
DEFAULT_LANGUAGE=en

# Supported languages
SUPPORTED_LANGUAGES=en,es,fr

# Translation file path
I18N_PATH=./src/i18n/i18n/
```

### 2. **CDN Integration**

- Serve translation files from CDN
- Implement cache invalidation
- Use versioned translation files

### 3. **Database Translations**

For dynamic content (event descriptions, candidate bios):

- Store translations in database
- Use translation service for database content
- Implement admin interface for translation management

## 📊 **Analytics and Monitoring**

### 1. **Language Usage Tracking**

```javascript
// Track language preferences
analytics.track("language_selected", {
  language: selectedLanguage,
  timestamp: new Date(),
});
```

### 2. **Translation Coverage**

- Monitor missing translations
- Track translation usage
- Identify popular languages

## 🎉 **Conclusion**

The KCS Voting System now supports comprehensive internationalization, making it accessible to users worldwide. The implementation provides:

- ✅ **Backend i18n** for API responses and server-side content
- ✅ **Frontend i18n** for user interface elements
- ✅ **Multiple language support** (English, Spanish, French)
- ✅ **Dynamic language detection** and switching
- ✅ **Easy extensibility** for adding new languages
- ✅ **Comprehensive testing** and demo tools

This makes your voting system truly global and accessible to diverse user bases! 🌍


