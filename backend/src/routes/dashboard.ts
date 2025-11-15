import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/dashboard
 * Get aggregated dashboard metrics
 */
router.get('/', async (req, res) => {
  try {
    const [
      totalLeads,
      searchExportLeads,
      outreachSent,
      messageSent,
      repliesScraped,
      warmLeads,
      coldLeads,
      noResponseLeads,
      leadsByDate,
      funnelData,
      campaignPerformance
    ] = await Promise.all([
      // Total leads
      prisma.lead.count(),

      // Leads from search export
      prisma.lead.count({ where: { fromSearchExport: true } }),

      // Outreach sent
      prisma.lead.count({ where: { outreachSent: true } }),

      // Message sent
      prisma.lead.count({ where: { messageSent: true } }),

      // Replies scraped
      prisma.lead.count({ where: { replyText: { not: null } } }),

      // Warm leads
      prisma.lead.count({ where: { leadTemperature: 'warm' } }),

      // Cold leads
      prisma.lead.count({ where: { leadTemperature: 'cold' } }),

      // No response
      prisma.lead.count({ where: { leadTemperature: 'no_response' } }),

      // Daily activity (last 30 days)
      prisma.lead.groupBy({
        by: ['createdAt'],
        _count: true,
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
          }
        }
      }),

      // Funnel data
      Promise.all([
        prisma.lead.count({ where: { outreachSent: true } }),
        prisma.lead.count({ where: { messageSent: true } }),
        prisma.lead.count({ where: { replyText: { not: null } } })
      ]),

      // Campaign performance
      prisma.lead.groupBy({
        by: ['campaignId'],
        _count: true,
        where: {
          campaignId: { not: null }
        }
      })
    ]);

    // Process daily activity
    const dailyActivity = leadsByDate.map(item => ({
      date: item.createdAt.toISOString().split('T')[0],
      count: item._count
    }));

    // Process funnel
    const [outreachCount, messageCount, replyCount] = funnelData;
    const funnel = [
      { stage: 'Outreach Sent', count: outreachCount },
      { stage: 'Message Sent', count: messageCount },
      { stage: 'Replied', count: replyCount }
    ];

    // Process campaign performance
    const campaigns = await prisma.campaign.findMany({
      where: {
        id: { in: campaignPerformance.map(c => c.campaignId!).filter(Boolean) }
      }
    });

    const campaignData = campaignPerformance.map(perf => {
      const campaign = campaigns.find(c => c.id === perf.campaignId);
      return {
        campaignId: perf.campaignId,
        campaignName: campaign?.name || 'Unknown',
        leadCount: perf._count
      };
    });

    res.json({
      kpis: {
        totalLeads,
        searchExportLeads,
        outreachSent,
        messageSent,
        repliesScraped,
        warmLeads,
        coldLeads,
        noResponseLeads
      },
      dailyActivity,
      funnel,
      campaignPerformance: campaignData
    });
  } catch (error) {
    console.error('Dashboard metrics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export { router as dashboardRoutes };

