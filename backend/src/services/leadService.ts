import { PrismaClient, Lead } from '@prisma/client';
import { classifyLeadTemperature, shouldMarkAsNoResponse } from '../utils/leadClassification';

const prisma = new PrismaClient();

export interface CreateLeadData {
  name?: string;
  linkedinUrl: string;
  company?: string;
  title?: string;
  email?: string;
  phone?: string;
  location?: string;
  domain?: string;
  campaignId?: string;
  notes?: string;
}

export interface UpdateLeadData {
  name?: string;
  company?: string;
  title?: string;
  email?: string;
  phone?: string;
  location?: string;
  domain?: string;
  campaignId?: string;
  notes?: string;
  leadTemperature?: 'warm' | 'cold' | 'no_response';
}

export class LeadService {
  /**
   * Find or create a lead by LinkedIn URL
   */
  async findOrCreateLead(data: CreateLeadData): Promise<Lead> {
    const existingLead = await prisma.lead.findUnique({
      where: { linkedinUrl: data.linkedinUrl }
    });

    if (existingLead) {
      return existingLead;
    }

    return prisma.lead.create({
      data: {
        name: data.name,
        linkedinUrl: data.linkedinUrl,
        company: data.company,
        title: data.title,
        email: data.email,
        phone: data.phone,
        location: data.location,
        domain: data.domain,
        campaignId: data.campaignId,
        notes: data.notes,
        fromSearchExport: true
      }
    });
  }

  /**
   * Update lead with new data, merging fields
   */
  async updateLead(linkedinUrl: string, data: Partial<CreateLeadData & {
    outreachSent?: boolean;
    connectionRequestSent?: boolean;
    messageSent?: boolean;
    messageContent?: string;
    replyText?: string;
    replyTimestamp?: Date;
  }>): Promise<Lead> {
    const existingLead = await prisma.lead.findUnique({
      where: { linkedinUrl }
    });

    if (!existingLead) {
      throw new Error(`Lead with LinkedIn URL ${linkedinUrl} not found`);
    }

    // Classify temperature if reply text is provided
    let leadTemperature = existingLead.leadTemperature;
    if (data.replyText) {
      leadTemperature = classifyLeadTemperature(data.replyText);
    }

    // Update lastUpdated timestamp
    const updateData: any = {
      ...data,
      lastUpdated: new Date()
    };

    if (leadTemperature !== existingLead.leadTemperature) {
      updateData.leadTemperature = leadTemperature;
    }

    return prisma.lead.update({
      where: { linkedinUrl },
      data: updateData
    });
  }

  /**
   * Get all leads with filters
   */
  async getLeads(filters: {
    leadTemperature?: string;
    campaignId?: string;
    hasEmail?: boolean;
    hasReply?: boolean;
    outreachSent?: boolean;
    messageSent?: boolean;
    search?: string;
  } = {}) {
    const where: any = {};

    if (filters.leadTemperature) {
      where.leadTemperature = filters.leadTemperature;
    }

    if (filters.campaignId) {
      where.campaignId = filters.campaignId;
    }

    if (filters.hasEmail === true) {
      where.email = { not: null };
    } else if (filters.hasEmail === false) {
      where.email = null;
    }

    if (filters.hasReply === true) {
      where.replyText = { not: null };
    } else if (filters.hasReply === false) {
      where.replyText = null;
    }

    if (filters.outreachSent !== undefined) {
      where.outreachSent = filters.outreachSent;
    }

    if (filters.messageSent !== undefined) {
      where.messageSent = filters.messageSent;
    }

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { company: { contains: filters.search, mode: 'insensitive' } },
        { title: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } }
      ];
    }

    return prisma.lead.findMany({
      where,
      include: {
        campaign: true
      },
      orderBy: {
        lastUpdated: 'desc'
      }
    });
  }

  /**
   * Get lead by ID
   */
  async getLeadById(id: string): Promise<Lead | null> {
    return prisma.lead.findUnique({
      where: { id },
      include: {
        campaign: true
      }
    });
  }

  /**
   * Update lead by ID
   */
  async updateLeadById(id: string, data: UpdateLeadData): Promise<Lead> {
    return prisma.lead.update({
      where: { id },
      data: {
        ...data,
        lastUpdated: new Date()
      },
      include: {
        campaign: true
      }
    });
  }

  /**
   * Delete lead
   */
  async deleteLead(id: string): Promise<void> {
    await prisma.lead.delete({
      where: { id }
    });
  }

  /**
   * Bulk update leads
   */
  async bulkUpdate(ids: string[], data: UpdateLeadData): Promise<{ count: number }> {
    return prisma.lead.updateMany({
      where: {
        id: { in: ids }
      },
      data: {
        ...data,
        lastUpdated: new Date()
      }
    });
  }

  /**
   * Bulk delete leads
   */
  async bulkDelete(ids: string[]): Promise<{ count: number }> {
    return prisma.lead.deleteMany({
      where: {
        id: { in: ids }
      }
    });
  }
}

export const leadService = new LeadService();

