# QR Code Expiration Configuration

## Overview

The KCS Voting System now supports configurable QR code expiration times, allowing organizers to set custom validity periods for their voting QR codes. This is particularly useful for long-running elections that span weeks or months.

## Features

### ✅ **Configurable Expiration Times**

- **Default**: 24 hours (backward compatible)
- **Range**: 1 hour to 1 year (8,760 hours)
- **Flexible**: Set different expiration times for different events
- **Real-time**: Expiration time calculated when QR code is generated

### ✅ **Smart Validation**

- **Automatic Expiration Check**: QR codes are automatically invalidated after expiration
- **Remaining Time Display**: Shows how much time is left before expiration
- **Backward Compatibility**: Old QR codes without expiration still work (24-hour limit)

### ✅ **Enhanced Security**

- **Time-based Security**: Prevents reuse of old QR codes
- **Event-specific Expiration**: Each QR code can have its own expiration time
- **Signature Validation**: QR codes are still cryptographically signed

## API Endpoints

### 1. Generate Event QR Code with Custom Expiration

```http
GET /api/events/{eventId}/qr-code?expirationHours={hours}
```

**Parameters:**

- `eventId` (required): Event ID
- `expirationHours` (optional): Expiration time in hours (default: 24)
- `format` (optional): dataurl, svg, or buffer (default: dataurl)
- `width` (optional): QR code width in pixels
- `color` (optional): QR code color (hex format)

**Example:**

```bash
curl "http://localhost:3000/api/events/123e4567-e89b-12d3-a456-426614174000/qr-code?expirationHours=720&format=dataurl&width=400"
```

### 2. Generate Public QR Code with Custom Expiration

```http
GET /api/qr-code/public/{institutionSlug}/{eventSlug}?expirationHours={hours}
```

**Parameters:**

- `institutionSlug` (required): Institution slug
- `eventSlug` (required): Event slug
- `expirationHours` (optional): Expiration time in hours (default: 24)

**Example:**

```bash
curl "http://localhost:3000/api/qr-code/public/test-university/student-council-2024?expirationHours=168"
```

### 3. Generate Category QR Code with Custom Expiration

```http
GET /api/events/{eventId}/categories/{categoryId}/qr-code?expirationHours={hours}
```

**Parameters:**

- `eventId` (required): Event ID
- `categoryId` (required): Category ID
- `expirationHours` (optional): Expiration time in hours (default: 24)

### 4. Validate QR Code with Expiration Check

```http
POST /api/qr-code/validate
```

**Request Body:**

```json
{
  "qrData": "{\"eventId\":\"...\",\"expiresAt\":1234567890,...}"
}
```

**Response:**

```json
{
  "success": true,
  "message": "QR code is valid",
  "data": {
    "event": {...},
    "votingUrl": "...",
    "remainingTime": 23.5,
    "isExpired": false,
    "expiresAt": "2024-01-15T10:30:00.000Z"
  }
}
```

## Usage Examples

### 1. Short-term Event (1 day)

```bash
curl "http://localhost:3000/api/events/event123/qr-code?expirationHours=24"
```

### 2. Weekly Event (1 week)

```bash
curl "http://localhost:3000/api/events/event123/qr-code?expirationHours=168"
```

### 3. Monthly Event (1 month)

```bash
curl "http://localhost:3000/api/events/event123/qr-code?expirationHours=720"
```

### 4. Long-term Election (3 months)

```bash
curl "http://localhost:3000/api/events/event123/qr-code?expirationHours=2160"
```

### 5. Annual Event (1 year)

```bash
curl "http://localhost:3000/api/events/event123/qr-code?expirationHours=8760"
```

## QR Code Data Structure

The QR code now includes an `expiresAt` timestamp:

```json
{
  "eventId": "123e4567-e89b-12d3-a456-426614174000",
  "institutionId": "550e8400-e29b-41d4-a716-446655440000",
  "eventSlug": "student-council-2024",
  "institutionSlug": "test-university",
  "timestamp": 1703123456789,
  "expiresAt": 1703209856789,
  "signature": "abc123def456"
}
```

## Frontend Integration

### JavaScript Example

```javascript
// Generate QR code with custom expiration
async function generateQRCode(eventId, expirationHours = 24) {
  const response = await fetch(
    `/api/events/${eventId}/qr-code?expirationHours=${expirationHours}`
  );
  const data = await response.json();

  if (data.success) {
    const expirationDate = new Date(data.data.expiresAt);
    const hoursLeft = (expirationDate - new Date()) / (1000 * 60 * 60);

    console.log(`QR code expires in ${hoursLeft.toFixed(1)} hours`);
    return data.data.qrCode;
  }
}

// Validate QR code
async function validateQRCode(qrData) {
  const response = await fetch("/api/qr-code/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ qrData }),
  });

  const result = await response.json();

  if (result.success) {
    console.log(`Valid QR code, ${result.data.remainingTime} hours remaining`);
  } else {
    console.log("QR code is invalid or expired");
  }
}
```

## Best Practices

### 1. **Choose Appropriate Expiration Times**

- **Quick Polls**: 1-24 hours
- **Daily Events**: 24-48 hours
- **Weekly Elections**: 168 hours (1 week)
- **Monthly Elections**: 720 hours (1 month)
- **Long-term Elections**: 2160+ hours (3+ months)

### 2. **Monitor QR Code Usage**

- Check remaining time before expiration
- Regenerate QR codes if needed
- Use validation endpoint to check status

### 3. **Security Considerations**

- Shorter expiration times = higher security
- Longer expiration times = more convenience
- Balance security needs with user experience

### 4. **Error Handling**

```javascript
try {
  const qrCode = await generateQRCode(eventId, 720);
  // Use QR code
} catch (error) {
  if (error.message.includes("expired")) {
    // Handle expired QR code
    console.log("QR code has expired, please generate a new one");
  }
}
```

## Migration from Fixed 24-Hour Expiration

The system is fully backward compatible:

1. **Old QR codes** (without `expiresAt`) still work with 24-hour limit
2. **New QR codes** use the configurable expiration time
3. **No breaking changes** to existing API endpoints
4. **Gradual migration** - update clients as needed

## Demo and Testing

Visit the demo page to test different expiration times:

```
http://localhost:8080/expiration-demo.html
```

The demo allows you to:

- Generate QR codes with different expiration times
- Test validation with remaining time display
- See expiration warnings and alerts
- Copy QR code data and voting URLs

## Troubleshooting

### Common Issues

1. **QR Code Expires Too Quickly**
   - Increase `expirationHours` parameter
   - Check if event is still active

2. **QR Code Never Expires**
   - Verify `expiresAt` field in QR data
   - Check system clock synchronization

3. **Validation Fails**
   - Ensure QR code data is valid JSON
   - Check if QR code has expired
   - Verify event is still active

### Debug Information

Enable debug logging to see expiration details:

```javascript
console.log("QR Code Data:", JSON.parse(qrData));
console.log("Expires At:", new Date(JSON.parse(qrData).expiresAt));
console.log("Current Time:", new Date());
```

## Conclusion

The configurable QR code expiration feature provides the flexibility needed for various types of voting events, from quick polls to long-term elections. The system maintains backward compatibility while offering enhanced security and user experience through customizable expiration times.


