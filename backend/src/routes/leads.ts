import { Router } from 'express';
import { leadService } from '../services/leadService';
import { z } from 'zod';

const router = Router();

const updateLeadSchema = z.object({
  name: z.string().optional(),
  company: z.string().optional(),
  title: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  domain: z.string().optional(),
  campaignId: z.string().optional(),
  notes: z.string().optional(),
  leadTemperature: z.enum(['warm', 'cold', 'no_response']).optional()
});

/**
 * GET /api/leads
 * Get all leads with optional filters
 */
router.get('/', async (req, res) => {
  try {
    const filters = {
      leadTemperature: req.query.temperature as string | undefined,
      campaignId: req.query.campaignId as string | undefined,
      hasEmail: req.query.hasEmail === 'true' ? true : req.query.hasEmail === 'false' ? false : undefined,
      hasReply: req.query.hasReply === 'true' ? true : req.query.hasReply === 'false' ? false : undefined,
      outreachSent: req.query.outreachSent === 'true' ? true : req.query.outreachSent === 'false' ? false : undefined,
      messageSent: req.query.messageSent === 'true' ? true : req.query.messageSent === 'false' ? false : undefined,
      search: req.query.search as string | undefined
    };

    const leads = await leadService.getLeads(filters);
    res.json(leads);
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/leads/:id
 * Get a single lead by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const lead = await leadService.getLeadById(req.params.id);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    res.json(lead);
  } catch (error) {
    console.error('Get lead error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * PUT /api/leads/:id
 * Update a lead
 */
router.put('/:id', async (req, res) => {
  try {
    const data = updateLeadSchema.parse(req.body);
    const lead = await leadService.updateLeadById(req.params.id, data);
    res.json(lead);
  } catch (error) {
    console.error('Update lead error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid data', details: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/leads/:id
 * Delete a lead
 */
router.delete('/:id', async (req, res) => {
  try {
    await leadService.deleteLead(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/leads/bulk-update
 * Bulk update leads
 */
router.post('/bulk-update', async (req, res) => {
  try {
    const { ids, data } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'ids must be a non-empty array' });
    }

    const updateData = updateLeadSchema.parse(data);
    const result = await leadService.bulkUpdate(ids, updateData);
    res.json(result);
  } catch (error) {
    console.error('Bulk update error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid data', details: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/leads/bulk-delete
 * Bulk delete leads
 */
router.post('/bulk-delete', async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'ids must be a non-empty array' });
    }

    const result = await leadService.bulkDelete(ids);
    res.json(result);
  } catch (error) {
    console.error('Bulk delete error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/leads/export/csv
 * Export leads as CSV
 */
router.get('/export/csv', async (req, res) => {
  try {
    const filters = {
      leadTemperature: req.query.temperature as string | undefined,
      campaignId: req.query.campaignId as string | undefined
    };

    const leads = await leadService.getLeads(filters);

    // Generate CSV
    const headers = [
      'Name',
      'LinkedIn URL',
      'Title',
      'Company',
      'Email',
      'Phone',
      'Location',
      'Outreach Sent',
      'Message Sent',
      'Reply Status',
      'Lead Temperature',
      'Last Updated',
      'Notes'
    ];

    const rows = leads.map(lead => [
      lead.name || '',
      lead.linkedinUrl,
      lead.title || '',
      lead.company || '',
      lead.email || '',
      lead.phone || '',
      lead.location || '',
      lead.outreachSent ? 'Yes' : 'No',
      lead.messageSent ? 'Yes' : 'No',
      lead.replyText ? 'Replied' : 'No Reply',
      lead.leadTemperature,
      lead.lastUpdated.toISOString(),
      lead.notes || ''
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads-export.csv');
    res.send(csv);
  } catch (error) {
    console.error('Export CSV error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export { router as leadRoutes };

