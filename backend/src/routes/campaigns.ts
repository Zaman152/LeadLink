import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

const createCampaignSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional()
});

const updateCampaignSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional()
});

/**
 * GET /api/campaigns
 * Get all campaigns
 */
router.get('/', async (req, res) => {
  try {
    const campaigns = await prisma.campaign.findMany({
      include: {
        _count: {
          select: { leads: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(campaigns.map(c => ({
      ...c,
      leadCount: c._count.leads
    })));
  } catch (error) {
    console.error('Get campaigns error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/campaigns/:id
 * Get a single campaign
 */
router.get('/:id', async (req, res) => {
  try {
    const campaign = await prisma.campaign.findUnique({
      where: { id: req.params.id },
      include: {
        _count: {
          select: { leads: true }
        }
      }
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    res.json({
      ...campaign,
      leadCount: campaign._count.leads
    });
  } catch (error) {
    console.error('Get campaign error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/campaigns
 * Create a new campaign
 */
router.post('/', async (req, res) => {
  try {
    const data = createCampaignSchema.parse(req.body);
    const campaign = await prisma.campaign.create({ data });
    res.json(campaign);
  } catch (error) {
    console.error('Create campaign error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid data', details: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * PUT /api/campaigns/:id
 * Update a campaign
 */
router.put('/:id', async (req, res) => {
  try {
    const data = updateCampaignSchema.parse(req.body);
    const campaign = await prisma.campaign.update({
      where: { id: req.params.id },
      data
    });
    res.json(campaign);
  } catch (error) {
    console.error('Update campaign error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid data', details: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/campaigns/:id
 * Delete a campaign
 */
router.delete('/:id', async (req, res) => {
  try {
    await prisma.campaign.delete({
      where: { id: req.params.id }
    });
    res.json({ success: true });
  } catch (error) {
    console.error('Delete campaign error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export { router as campaignRoutes };

