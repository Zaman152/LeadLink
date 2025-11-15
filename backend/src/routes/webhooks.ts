import { Router } from 'express';
import { leadService } from '../services/leadService';
import { z } from 'zod';

const router = Router();

// Validation schemas
const linkedinOutreachSchema = z.object({
  profile_url: z.string().url(),
  name: z.string().optional(),
  job_title: z.string().optional(),
  company: z.string().optional(),
  connection_request_sent: z.boolean().optional(),
  timestamp: z.string().optional()
});

const linkedinMessageSenderSchema = z.object({
  profile_url: z.string().url(),
  message_sent: z.boolean().optional(),
  message_content: z.string().optional(),
  message_timestamp: z.string().optional()
});

const linkedinInboxScraperSchema = z.object({
  profile_url: z.string().url(),
  message_text: z.string().optional(),
  reply_timestamp: z.string().optional()
});

const linkedinSearchExportSchema = z.object({
  name: z.string().optional(),
  title: z.string().optional(),
  company: z.string().optional(),
  linkedin_url: z.string().url(),
  location: z.string().optional(),
  domain: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional()
});

/**
 * POST /webhook/linkedin-outreach
 * Receives data from LinkedIn Outreach agent
 */
router.post('/linkedin-outreach', async (req, res) => {
  try {
    const data = linkedinOutreachSchema.parse(req.body);

    // Find or create lead
    const lead = await leadService.findOrCreateLead({
      name: data.name,
      linkedinUrl: data.profile_url,
      company: data.company,
      title: data.job_title
    });

    // Update with outreach data
    await leadService.updateLead(data.profile_url, {
      connectionRequestSent: data.connection_request_sent ?? true,
      outreachSent: true
    });

    res.json({ success: true, leadId: lead.id });
  } catch (error) {
    console.error('LinkedIn Outreach webhook error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid payload', details: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /webhook/linkedin-message-sender
 * Receives data from LinkedIn Message Sender agent
 */
router.post('/linkedin-message-sender', async (req, res) => {
  try {
    const data = linkedinMessageSenderSchema.parse(req.body);

    // Find or create lead
    const lead = await leadService.findOrCreateLead({
      linkedinUrl: data.profile_url
    });

    // Update with message data
    const messageTimestamp = data.message_timestamp 
      ? new Date(data.message_timestamp) 
      : new Date();

    await leadService.updateLead(data.profile_url, {
      messageSent: data.message_sent ?? true,
      messageContent: data.message_content,
      replyTimestamp: messageTimestamp
    });

    res.json({ success: true, leadId: lead.id });
  } catch (error) {
    console.error('LinkedIn Message Sender webhook error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid payload', details: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /webhook/linkedin-inbox-scraper
 * Receives data from LinkedIn Inbox Scraper agent
 */
router.post('/linkedin-inbox-scraper', async (req, res) => {
  try {
    const data = linkedinInboxScraperSchema.parse(req.body);

    // Find or create lead
    const lead = await leadService.findOrCreateLead({
      linkedinUrl: data.profile_url
    });

    // Update with reply data
    const replyTimestamp = data.reply_timestamp 
      ? new Date(data.reply_timestamp) 
      : new Date();

    await leadService.updateLead(data.profile_url, {
      replyText: data.message_text,
      replyTimestamp: replyTimestamp
    });

    res.json({ success: true, leadId: lead.id });
  } catch (error) {
    console.error('LinkedIn Inbox Scraper webhook error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid payload', details: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /webhook/linkedin-search-export
 * Receives data from LinkedIn Search Export agent
 */
router.post('/linkedin-search-export', async (req, res) => {
  try {
    // Handle both single lead and bulk import
    const isArray = Array.isArray(req.body);
    const leads = isArray ? req.body : [req.body];

    const results = [];

    for (const item of leads) {
      const data = linkedinSearchExportSchema.parse(item);

      const lead = await leadService.findOrCreateLead({
        name: data.name,
        linkedinUrl: data.linkedin_url,
        company: data.company,
        title: data.title,
        location: data.location,
        domain: data.domain,
        email: data.email,
        phone: data.phone
      });

      results.push({ success: true, leadId: lead.id });
    }

    res.json({ 
      success: true, 
      imported: results.length,
      results 
    });
  } catch (error) {
    console.error('LinkedIn Search Export webhook error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid payload', details: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

export { router as webhookRoutes };

