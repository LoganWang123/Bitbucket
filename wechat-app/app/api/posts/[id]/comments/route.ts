import { prisma } from '@/lib/prisma';
import { getOrCreateAnonId } from '@/lib/session';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const items = await prisma.comment.findMany({
    where: { postId: params.id },
    orderBy: { createdAt: 'desc' }
  });
  return Response.json(items);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json().catch(() => null);
  if (!body) return new Response('Invalid JSON', { status: 400 });
  const { content, nickname } = body;
  if (!content) return new Response('Missing content', { status: 400 });
  const sessionId = getOrCreateAnonId(cookies());
  const created = await prisma.comment.create({
    data: { postId: params.id, content: String(content), nickname: nickname ? String(nickname) : null, sessionId }
  });
  return Response.json(created, { status: 201 });
}


