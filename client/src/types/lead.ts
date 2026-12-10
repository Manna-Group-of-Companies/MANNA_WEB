/** Optional enquiry details from the full contact form. */
export interface LeadDetails {
  name?: string;
  company?: string;
  phone?: string;
  reason?: string;
  message?: string;
}

export interface LeadPayload {
  email: string;
  details?: LeadDetails;
  /** Where on the site the lead was captured. */
  source?: string;
}

export interface LeadResponse {
  ok: boolean;
  message: string;
}

export type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';
