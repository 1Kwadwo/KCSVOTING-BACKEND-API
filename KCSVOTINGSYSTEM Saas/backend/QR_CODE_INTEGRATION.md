# QR Code Voting Integration

This document explains how to use the QR code voting feature in the KCS Voting System.

## Overview

The QR code feature allows users to quickly access voting events by scanning QR codes with their mobile devices. This makes the voting process more convenient and mobile-friendly.

## Features

- **Event QR Codes**: Generate QR codes for entire voting events
- **Category QR Codes**: Generate QR codes for specific voting categories
- **Multiple Formats**: Support for DataURL, SVG, and Buffer formats
- **Security**: QR codes include timestamps and signatures for validation
- **Customization**: Configurable size, colors, and error correction levels

## API Endpoints

### 1. Generate Event QR Code

**GET** `/api/events/:eventId/qr-code`

Query Parameters:

- `format` (optional): `dataurl` | `svg` | `buffer` (default: `dataurl`)
- `width` (optional): QR code width in pixels (default: 300)
- `margin` (optional): QR code margin (default: 2)
- `color` (optional): QR code color (default: black)

Example:

```bash
GET /api/events/123e4567-e89b-12d3-a456-426614174000/qr-code?format=dataurl&width=400&color=#0066CC
```

Response:

```json
{
  "success": true,
  "data": {
    "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
    "event": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "name": "Student Council Election",
      "slug": "student-council-2024",
      "institutionSlug": "university-ghana"
    },
    "votingUrl": "http://localhost:3000/vote/university-ghana/student-council-2024"
  }
}
```

### 2. Generate Category QR Code

**GET** `/api/events/:eventId/categories/:categoryId/qr-code`

Query Parameters: Same as event QR code

Example:

```bash
GET /api/events/123e4567-e89b-12d3-a456-426614174000/categories/456e7890-e89b-12d3-a456-426614174001/qr-code?format=svg
```

### 3. Validate QR Code

**POST** `/api/qr-code/validate`

Request Body:

```json
{
  "qrData": "{\"eventId\":\"123e4567-e89b-12d3-a456-426614174000\",\"institutionId\":\"789e0123-e89b-12d3-a456-426614174002\",\"eventSlug\":\"student-council-2024\",\"institutionSlug\":\"university-ghana\",\"timestamp\":1703123456789,\"signature\":\"abc123def456\"}"
}
```

Response:

```json
{
  "success": true,
  "message": "QR code is valid",
  "data": {
    "event": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "name": "Student Council Election",
      "slug": "student-council-2024",
      "institutionSlug": "university-ghana",
      "isActive": true,
      "startsAt": "2024-01-01T00:00:00.000Z",
      "endsAt": "2024-01-31T23:59:59.000Z"
    },
    "votingUrl": "http://localhost:3000/vote/university-ghana/student-council-2024"
  }
}
```

### 4. Public QR Code Access

**GET** `/api/qr-code/public/:institutionSlug/:eventSlug`

This endpoint allows public access to QR codes without authentication.

Example:

```bash
GET /api/qr-code/public/university-ghana/student-council-2024?format=dataurl&width=500
```

## QR Code Data Structure

QR codes contain JSON data with the following structure:

```json
{
  "eventId": "123e4567-e89b-12d3-a456-426614174000",
  "institutionId": "789e0123-e89b-12d3-a456-426614174002",
  "eventSlug": "student-council-2024",
  "institutionSlug": "university-ghana",
  "timestamp": 1703123456789,
  "signature": "abc123def456"
}
```

## Security Features

1. **Timestamp Validation**: QR codes expire after 24 hours
2. **Signature Verification**: QR codes include HMAC signatures for authenticity
3. **Event Validation**: QR codes are validated against active events
4. **Institution Verification**: QR codes are tied to specific institutions

## Configuration

Add the following environment variable to your `.env` file:

```env
QR_CODE_SECRET=your-qr-code-secret-key-here
```

## Frontend Integration

### Displaying QR Codes

```javascript
// Fetch QR code data
const response = await fetch(
  "/api/events/123e4567-e89b-12d3-a456-426614174000/qr-code"
);
const data = await response.json();

// Display QR code
const img = document.createElement("img");
img.src = data.data.qrCode;
document.body.appendChild(img);
```

### Scanning QR Codes

```javascript
// Using a QR code scanner library (e.g., QuaggaJS, ZXing)
function onQRCodeScanned(qrData) {
  // Validate QR code
  fetch("/api/qr-code/validate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ qrData }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        // Redirect to voting page
        window.location.href = data.data.votingUrl;
      } else {
        alert("Invalid QR code");
      }
    });
}
```

## Usage Examples

### 1. Generate QR Code for Event

```bash
curl -X GET "http://localhost:3000/api/events/123e4567-e89b-12d3-a456-426614174000/qr-code?format=dataurl&width=400" \
  -H "Authorization: Bearer your-jwt-token"
```

### 2. Generate QR Code for Category

```bash
curl -X GET "http://localhost:3000/api/events/123e4567-e89b-12d3-a456-426614174000/categories/456e7890-e89b-12d3-a456-426614174001/qr-code?format=svg" \
  -H "Authorization: Bearer your-jwt-token"
```

### 3. Validate QR Code

```bash
curl -X POST "http://localhost:3000/api/qr-code/validate" \
  -H "Content-Type: application/json" \
  -d '{"qrData": "{\"eventId\":\"123e4567-e89b-12d3-a456-426614174000\",\"institutionId\":\"789e0123-e89b-12d3-a456-426614174002\",\"eventSlug\":\"student-council-2024\",\"institutionSlug\":\"university-ghana\",\"timestamp\":1703123456789,\"signature\":\"abc123def456\"}"}'
```

## Error Handling

The API returns appropriate error messages for various scenarios:

- **Event not found**: When the event ID doesn't exist
- **Invalid QR code data**: When QR code data is malformed or expired
- **Event inactive**: When the event is no longer active
- **Invalid signature**: When QR code signature verification fails

## Best Practices

1. **QR Code Size**: Use appropriate sizes for different use cases (small for mobile, large for print)
2. **Error Correction**: Use higher error correction levels for physical QR codes
3. **Expiration**: QR codes expire after 24 hours for security
4. **Validation**: Always validate QR codes before processing
5. **Fallback**: Provide alternative access methods if QR code scanning fails

## Testing

Run the test suite to verify QR code functionality:

```bash
npm test -- --testPathPattern=qr-code
```

## Troubleshooting

### Common Issues

1. **QR Code not generating**: Check if the event exists and is active
2. **Invalid QR code**: Verify the QR code hasn't expired (24-hour limit)
3. **Signature validation failed**: Check QR_CODE_SECRET environment variable
4. **Event not found**: Ensure the event ID is correct and the event exists

### Debug Mode

Enable debug logging by setting the log level in your environment:

```env
LOG_LEVEL=debug
```

This will provide detailed information about QR code generation and validation processes.

