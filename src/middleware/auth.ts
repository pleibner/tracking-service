import { Request, Response, NextFunction } from 'express';
import { DomainAllowlist } from '../models/DomainAllowlist';

const extractHostname = (url: string): string | null => {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.toLowerCase();
  } catch {
    return null;
  }
};

export const authenticateRequest = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authToken = process.env.AUTH_TOKEN;
    const authorization = req.headers.authorization;
    const origin = req.headers.origin as string;
    const referer = req.headers.referer as string;

    if (authorization?.startsWith('Bearer ')) {
      const token = authorization.substring(7);
      if (authToken && token === authToken) {
        return next(); 
      }
    }

    let hostname: string | null = null;

    if (origin) {
      hostname = extractHostname(origin);
    } else if (referer) {
      hostname = extractHostname(referer);
    }

    if (hostname) {
      const allowedDomain = await DomainAllowlist.findOne({
        domain: hostname
      });

      if (allowedDomain) {
        return next();
      }
    }

    return res.status(403).json({
      error: 'Access denied.'
    });

  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(500).json({
      error: 'Authentication service error'
    });
  }
};
