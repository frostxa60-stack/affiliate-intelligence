import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { contentBriefs } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    await db.delete(contentBriefs)
      .where(and(eq(contentBriefs.id, id), eq(contentBriefs.userId, session.user.id)));

    return Response.json({ success: true });
  } catch (error) {
    console.error('Delete history error:', error);
    return Response.json({ error: 'Gagal hapus' }, { status: 500 });
  }
}