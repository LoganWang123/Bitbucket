import { prisma } from '@/lib/prisma';
import { getAnonId } from '@/lib/session';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const sessionId = getAnonId(cookies());
  if (!sessionId) return new Response('Unauthorized', { status: 401 });
  const comment = await prisma.comment.findUnique({ where: { id: params.id } });
  if (!comment) return new Response('Not found', { status: 404 });
  const post = await prisma.post.findUnique({ where: { id: comment.postId } });
  if (!post) return new Response('Not found', { status: 404 });
  if (comment.sessionId !== sessionId && post.sessionId !== sessionId) {
    return new Response('Forbidden', { status: 403 });
  }
  await prisma.comment.delete({ where: { id: params.id } });
  return new Response(null, { status: 204 });
}


