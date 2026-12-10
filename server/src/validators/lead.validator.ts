import { ValidationError } from '../utils/AppError.js';
import type { LeadDetails, LeadInput } from '../types/lead.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_SOURCE_LENGTH = 80;

/** Optional enquiry fields and their length limits. */
const DETAIL_LIMITS: Record<keyof LeadDetails, number> = {
  name: 120,
  company: 160,
  phone: 40,
  reason: 40,
  message: 4000,
};

/**
 * Narrows an untrusted request body to a LeadInput, or throws a
 * ValidationError carrying per-field messages.
 */
export function parseLeadInput(body: unknown): LeadInput {
  const fields: Record<string, string> = {};

  if (typeof body !== 'object' || body === null) {
    throw new ValidationError({ body: 'Expected a JSON object' });
  }

  const { email, source, details } = body as Record<string, unknown>;

  if (typeof email !== 'string' || email.trim() === '') {
    fields.email = 'Email is required';
  } else if (email.length > MAX_EMAIL_LENGTH) {
    fields.email = 'Email is too long';
  } else if (!EMAIL_RE.test(email.trim())) {
    fields.email = 'Enter a valid email address';
  }

  if (source !== undefined && typeof source !== 'string') {
    fields.source = 'Source must be a string';
  }

  let parsedDetails: LeadDetails | undefined;
  if (details !== undefined) {
    if (typeof details !== 'object' || details === null || Array.isArray(details)) {
      fields.details = 'Details must be an object';
    } else {
      parsedDetails = {};
      for (const key of Object.keys(DETAIL_LIMITS) as (keyof LeadDetails)[]) {
        const value = (details as Record<string, unknown>)[key];
        if (value === undefined || value === null) continue;
        if (typeof value !== 'string') {
          fields[`details.${key}`] = 'Must be a string';
        } else if (value.length > DETAIL_LIMITS[key]) {
          fields[`details.${key}`] = 'Too long';
        } else if (value.trim() !== '') {
          parsedDetails[key] = value.trim();
        }
      }
    }
  }

  if (Object.keys(fields).length > 0) {
    throw new ValidationError(fields);
  }

  return {
    email: (email as string).trim().toLowerCase(),
    source:
      typeof source === 'string' && source.trim() !== ''
        ? source.trim().slice(0, MAX_SOURCE_LENGTH)
        : 'unknown',
    ...(parsedDetails && Object.keys(parsedDetails).length > 0 ? { details: parsedDetails } : {}),
  };
}
