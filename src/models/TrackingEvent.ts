import mongoose, { Document, Schema } from 'mongoose';

export interface ITrackingEvent extends Document {
  eventType: string;
  eventName: string;
  source: string;
  properties: Record<string, any>;
  metadata: {
    userAgent?: string;
    ip?: string;
    referrer?: string;
    url?: string;
    timestamp: Date;
  };
  createdAt: Date;
}

const TrackingEventSchema = new Schema<ITrackingEvent>({
  eventType: {
    type: String,
    required: true,
    enum: ['page_view', 'click', 'form_submit', 'custom', 'error']
  },
  eventName: {
    type: String,
    required: true
  },
  source: {
    type: String,
    required: true,
    index: true  // Index for filtering by source
  },
  properties: {
    type: Schema.Types.Mixed,
    default: {}
  },
  metadata: {
    userAgent: String,
    ip: String,
    referrer: String,
    url: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }
}, {
  timestamps: true
});

// Add indexes for common queries
TrackingEventSchema.index({ eventType: 1, createdAt: -1 });
TrackingEventSchema.index({ createdAt: -1 });

export const TrackingEvent = mongoose.model<ITrackingEvent>('TrackingEvent', TrackingEventSchema);
