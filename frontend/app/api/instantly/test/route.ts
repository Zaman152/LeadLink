import { NextResponse } from 'next/server';

// Simple test route to verify API routes are working
export async function GET() {
  return NextResponse.json({
    message: 'Instantly.ai API routes are working!',
    timestamp: new Date().toISOString(),
    routes: {
      campaigns: '/api/instantly/campaigns',
      overview: '/api/instantly/analytics/overview',
      daily: '/api/instantly/analytics/daily',
      steps: '/api/instantly/analytics/steps',
    },
  });
}

