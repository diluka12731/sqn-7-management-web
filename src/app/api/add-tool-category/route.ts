import { NextResponse } from 'next/server';
import { addNewToolCategory } from '../../../../src/lib/firebase-tools';

export async function POST(request: Request) {
  try {
    const secret = process.env.ADMIN_CLEAR_TOOLS_KEY;
    const header = request.headers.get('x-admin-key') || request.headers.get('authorization');

    if (!secret || header !== secret) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { categoryName, initialTools } = body;

    if (!categoryName || typeof categoryName !== 'string') {
      return NextResponse.json({ success: false, message: 'Invalid categoryName' }, { status: 400 });
    }

    const result = await addNewToolCategory(categoryName, Array.isArray(initialTools) ? initialTools : []);
    if (result && result.success) {
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, message: result?.message || 'Failed to add category' }, { status: 500 });
  } catch (error) {
    console.error('Error in add-tool-category API:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
