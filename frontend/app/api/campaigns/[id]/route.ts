import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  console.log('🔍 Campaigns API route called (PUT)', params.id);

  try {
    const body = await request.json();
    console.log('Updating campaign:', params.id, body);

    // For now, return mock response
    // In production, you would update campaign in Instantly.ai or your database
    const updatedCampaign = {
      id: params.id,
      name: body.name,
      description: body.description || null,
      status: 1,
      leadCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    console.log('✅ Campaign updated (mock)');
    return NextResponse.json(updatedCampaign);
  } catch (error: any) {
    console.error('❌ Update campaign error:', error);
    return NextResponse.json(
      { error: 'Failed to update campaign', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  console.log('🔍 Campaigns API route called (DELETE)', params.id);

  try {
    console.log('Deleting campaign:', params.id);

    // For now, return success
    // In production, you would delete campaign from Instantly.ai or your database
    console.log('✅ Campaign deleted (mock)');
    return NextResponse.json({ success: true, id: params.id });
  } catch (error: any) {
    console.error('❌ Delete campaign error:', error);
    return NextResponse.json(
      { error: 'Failed to delete campaign', details: error.message },
      { status: 500 }
    );
  }
}

