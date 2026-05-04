import { NextResponse } from 'next/server';
import { clearAllTools } from '../../../lib/firebase-tools';

export async function POST(request: Request) {
  try {
    const secret = process.env.ADMIN_CLEAR_TOOLS_KEY;
    const header = request.headers.get('x-admin-key') || request.headers.get('authorization');

    if (!secret || header !== secret) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const result = await clearAllTools();
    if (result && result.success) {
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ success: false, message: result?.message || 'Failed' }, { status: 500 });
  } catch (error) {
    console.error('Error in clear-tools API:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
