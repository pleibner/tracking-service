import express, { Request, Response } from 'express';
import { TrackingEvent } from '../models/TrackingEvent';

const router = express.Router();

const getClientIP = (req: Request): string => {
  return (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
         (req.headers['x-real-ip'] as string) ||
         req.socket.remoteAddress ||
         req.ip ||
         'unknown';
};

// POST /api/track - Single event tracking
router.post('/track', async (req: Request, res: Response) => {
  try {
    const {
      eventType,
      eventName,
      source,
      properties = {}
    } = req.body;

    if (!eventType || !eventName || !source) {
      return res.status(400).json({
        error: 'Missing required fields: eventType, eventName, source'
      });
    }

    const validEventTypes = ['page_view', 'click', 'form_submit', 'custom', 'error'];
    if (!validEventTypes.includes(eventType)) {
      return res.status(400).json({
        error: 'Invalid eventType. Must be one of: ' + validEventTypes.join(', ')
      });
    }

    const trackingEvent = new TrackingEvent({
      eventType,
      eventName,
      source,
      properties,
      metadata: {
        userAgent: req.headers['user-agent'],
        ip: getClientIP(req),
        referrer: req.headers.referer,
        url: req.headers.origin || req.headers.host,
        timestamp: new Date()
      }
    });

    await trackingEvent.save();

    res.json({
      success: true,
      eventId: trackingEvent._id
    });
  } catch (error) {
    console.error('Error saving tracking event:', error);
    res.status(500).json({
      error: 'Failed to save tracking event'
    });
  }
});

// GET /api/events - Get events (for debugging/admin purposes)
router.get('/events', async (req: Request, res: Response) => {
  try {
    const {
      limit = 50,
      skip = 0,
      eventType,
      source,
      sessionId,
      userId
    } = req.query;

    const query: any = {};

    if (eventType) query.eventType = eventType;
    if (source) query.source = source;
    if (sessionId) query['properties.sessionId'] = sessionId;
    if (userId) query['properties.userId'] = userId;

    const events = await TrackingEvent
      .find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(Number(skip))
      .select('-metadata.ip');

    const total = await TrackingEvent.countDocuments(query);

    res.json({
      events,
      pagination: {
        total,
        limit: Number(limit),
        skip: Number(skip),
        hasMore: total > Number(skip) + Number(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({
      error: 'Failed to fetch events'
    });
  }
});

export default router;
