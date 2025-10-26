# Tracking Service

A simple, lightweight tracking service built with Node.js, Express, TypeScript, and MongoDB for collecting webpage analytics and custom events.

## Features

- **Event Tracking**: Track page views, clicks, form submissions, and custom events
- **Batch Processing**: Send multiple events in a single request
- **Privacy-Focused**: Minimal data collection with IP anonymization
- **Type-Safe**: Built with TypeScript for better development experience
- **Serverless Ready**: Optimized for Vercel deployment
- **Free Tier Friendly**: Uses MongoDB Atlas free tier

## Quick Start

### 1. Clone and Install

```bash
npm install
```

### 2. Environment Setup

Copy the example environment file:
```bash
cp env.example .env
```

Edit `.env` and add your MongoDB Atlas connection string:
```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/tracking-service?retryWrites=true&w=majority
```

### 3. MongoDB Atlas Setup (Free)

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free account
2. Create a new cluster (free tier)
3. Create a database user and whitelist your IP
4. Get your connection string from "Connect" → "Connect your application"
5. Replace `<password>` with your database user's password

### 4. Development

```bash
# Development with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### 5. Deploy to Vercel

1. Push your code to GitHub
2. Connect your repo to [Vercel](https://vercel.com)
3. Add your `MONGODB_URI` environment variable in Vercel's dashboard
4. Deploy!

## Source Identification

Each tracking request must include a `source` field that uniquely identifies which webpage or application sent the event. This allows you to:

- Filter events by source when querying
- Track events from multiple websites/apps in the same database
- Maintain separate analytics for different projects

**Examples of source values:**
- `"my-website"` - Your main website
- `"mobile-app"` - Mobile application
- `"landing-page"` - Marketing landing page
- `"admin-portal"` - Internal admin interface

## API Endpoints

### Track Single Event
```http
POST /api/track
Content-Type: application/json

{
  "eventType": "page_view",
  "eventName": "homepage_visit",
  "source": "my-website",
  "properties": {
    "page": "/home",
    "referrer": "google.com",
    "sessionId": "session_123",
    "userId": "user_456"
  }
}
```

**Response:**
```json
{
  "success": true,
  "eventId": "64f1a2b3c4d5e6f7g8h9i0j1"
}
```

### Track Multiple Events (Batch)
```http
POST /api/track/batch
Content-Type: application/json

{
  "events": [
    {
      "eventType": "page_view",
      "eventName": "product_page",
      "source": "my-website",
      "properties": {
        "product_id": "123",
        "sessionId": "session_123"
      }
    },
    {
      "eventType": "click",
      "eventName": "add_to_cart",
      "source": "my-website",
      "properties": {
        "product_id": "123",
        "quantity": 1,
        "sessionId": "session_123"
      }
    }
  ]
}
```

### Get Events (Debug/Admin)
```http
GET /api/events?limit=50&source=my-website&eventType=page_view&sessionId=session_123
```

### Health Check
```http
GET /health
```

## Event Types

- `page_view` - Page view events
- `click` - Click interactions
- `form_submit` - Form submission events
- `custom` - Custom application events
- `error` - Error tracking events

## Client Integration Example

### JavaScript (Vanilla)
```javascript
// Generate a session ID (store in localStorage)
const sessionId = localStorage.getItem('sessionId') ||
                  (localStorage.setItem('sessionId', Date.now().toString()), Date.now().toString());

// Track page view
fetch('https://your-tracking-service.vercel.app/api/track', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    eventType: 'page_view',
    eventName: 'page_load',
    source: 'my-website',
    properties: {
      page: window.location.pathname,
      referrer: document.referrer,
      sessionId: sessionId
    }
  })
});

// Track button click
document.getElementById('signup-btn').addEventListener('click', () => {
  fetch('https://your-tracking-service.vercel.app/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType: 'click',
      eventName: 'signup_button_click',
      source: 'my-website',
      properties: {
        button_location: 'hero_section',
        sessionId: sessionId
      }
    })
  });
});
```

### Vue.js/React Integration
```javascript
// Create a tracking composable/hook
const useTracking = () => {
  const track = (eventType, eventName, properties = {}) => {
    const sessionId = localStorage.getItem('sessionId') ||
                      localStorage.setItem('sessionId', Date.now().toString());

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType,
        eventName,
        source: 'my-website',
        properties: {
          ...properties,
          sessionId,
          timestamp: new Date().toISOString()
        }
      })
    });
  };

  return { track };
};
```

## Data Structure

Each tracking event includes:

```typescript
{
  eventType: string;     // 'page_view' | 'click' | 'form_submit' | 'custom' | 'error'
  eventName: string;     // Custom event name
  source: string;        // Identifies which webpage/app sent the event
  properties: object;    // Custom event properties (includes userId, sessionId, etc.)
  metadata: {
    userAgent?: string;  // Browser user agent
    ip?: string;         // Client IP (anonymized)
    referrer?: string;   // Referring URL
    url?: string;        // Current URL
    timestamp: Date;     // Event timestamp
  };
  createdAt: Date;       // Database timestamp
}
```

## Security & Privacy

- **Rate Limiting**: Implement on your Vercel account or add middleware
- **Data Retention**: Configure MongoDB Atlas data retention policies
- **GDPR Compliance**: Minimal personal data collection
- **IP Anonymization**: IPs are stored but can be hashed or removed
- **CORS**: Configured for cross-origin requests

## Development Scripts

```bash
npm run dev      # Start development server with hot reload
npm run build    # Build for production
npm run start    # Start production server
```

## Deployment

### Vercel (Recommended)
1. Connect your GitHub repo to Vercel
2. Add `MONGODB_URI` environment variable
3. Deploy automatically on push

### Other Platforms
- **Railway**: Similar to Vercel, supports Node.js
- **Render**: Free tier available
- **Heroku**: Traditional hosting option

## Cost Estimation (Free Tiers)

- **MongoDB Atlas**: 512MB free storage (~100K events)
- **Vercel**: 100GB bandwidth, generous function calls
- **Domain**: Free with Vercel or use custom domain

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test locally
5. Submit a pull request

## License

MIT License - feel free to use for personal and commercial projects.
