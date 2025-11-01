import mongoose, { Document, Schema } from 'mongoose';

export interface IDomainAllowlist extends Document {
  domain: string;
}

const DomainAllowlistSchema = new Schema<IDomainAllowlist>({
  domain: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  }
}, {
  collection: 'domainallowlist'
});

export const DomainAllowlist = mongoose.model<IDomainAllowlist>('DomainAllowlist', DomainAllowlistSchema);
