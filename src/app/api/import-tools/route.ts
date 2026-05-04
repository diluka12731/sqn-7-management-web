import { NextResponse } from 'next/server';
import { addNewToolToCategory } from '../../../../src/lib/firebase-tools';

export async function POST(request: Request) {
  try {
    const secret = process.env.ADMIN_CLEAR_TOOLS_KEY;
    const header = request.headers.get('x-admin-key') || request.headers.get('authorization');

    if (!secret || header !== secret) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Accept either { items: [{ category, description, size, qty, photoUrl }] }
    // or { categoryName, tools: [...] } for a single category import
    if (Array.isArray(body?.items)) {
      const items = body.items;
      const results = [] as Array<{ success: boolean; id?: string; message?: string }>;

      for (const it of items) {
        if (!it || !it.category) continue;
        const tool = {
          description: it.description || '',
          size: it.size || '',
          qty: typeof it.qty === 'number' ? it.qty : Number(it.qty) || 1,
          photoUrl: it.photoUrl || '',
        } as any;

        const res = await addNewToolToCategory(it.category, tool);
        results.push(res);
      }

      return NextResponse.json({ success: true, results });
    }

    if (body?.categoryName && Array.isArray(body?.tools)) {
      const categoryName = body.categoryName;
      const tools = body.tools;
      const results = [] as Array<{ success: boolean; id?: string; message?: string }>;

      for (const t of tools) {
        const tool = {
          description: t.description || '',
          size: t.size || '',
          qty: typeof t.qty === 'number' ? t.qty : Number(t.qty) || 1,
          photoUrl: t.photoUrl || '',
        } as any;

        const res = await addNewToolToCategory(categoryName, tool);
        results.push(res);
      }

      return NextResponse.json({ success: true, results });
    }

    return NextResponse.json({ success: false, message: 'Invalid payload' }, { status: 400 });
  } catch (error) {
    console.error('Error in import-tools API:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
