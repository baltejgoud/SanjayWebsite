import { site } from '../content/site'

export type Enquiry = Record<string, string | string[]>

/** Sends a form. Returns 'preview' when no endpoint is set, so the page can say that nothing was sent. */
export async function sendEnquiry(enquiry: Enquiry): Promise<'sent' | 'preview'> {
  if (!site.enquiryEndpoint) return 'preview'
  const response = await fetch(site.enquiryEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(enquiry),
  })
  if (!response.ok) throw new Error(`Enquiry failed with status ${response.status}`)
  return 'sent'
}
