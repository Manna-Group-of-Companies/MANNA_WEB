/** Optional enquiry details sent by the full contact form (the 3D site's /api/contact). */
export interface LeadDetails {
  name?: string;
  company?: string;
  phone?: string;
  reason?: string;
  message?: string;
}

export interface LeadInput {
  email: string;
  source: string;
  /** Absent for email-only captures such as the footer CTA. */
  details?: LeadDetails;
}

export interface LeadRecord extends LeadInput {
  id: string;
  createdAt: string;
  userAgent: string | null;
}
