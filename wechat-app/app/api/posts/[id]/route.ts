import { prisma } from '@/lib/prisma';
import { getAnonId } from '@/lib/session';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const post = await prisma.post.findUnique({ where: { id: params.id } });
  if (!post) return new Response('Not found', { status: 404 });
  return Response.json(post);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json().catch(() => null);
  if (!body) return new Response('Invalid JSON', { status: 400 });
  const sessionId = getAnonId(cookies());
  if (!sessionId) return new Response('Unauthorized', { status: 401 });
  const post = await prisma.post.findUnique({ where: { id: params.id } });
  if (!post) return new Response('Not found', { status: 404 });
  if (post.sessionId !== sessionId) return new Response('Forbidden', { status: 403 });
  const { title, imageUrl, phone, description, price, qrUrl, nickname } = body;
  const updated = await prisma.post.update({
    where: { id: params.id },
    data: {
      title: String(title ?? post.title),
      imageUrl: imageUrl != null ? String(imageUrl) : post.imageUrl,
      phone: String(phone ?? post.phone),
      description: String(description ?? post.description),
      price: price != null ? Number(price) : post.price,
      qrUrl: qrUrl != null ? String(qrUrl) : post.qrUrl,
      nickname: nickname != null ? String(nickname) : post.nickname
    }
  });
  return Response.json(updated);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const sessionId = getAnonId(cookies());
  if (!sessionId) return new Response('Unauthorized', { status: 401 });
  const post = await prisma.post.findUnique({ where: { id: params.id } });
  if (!post) return new Response('Not found', { status: 404 });
  if (post.sessionId !== sessionId) return new Response('Forbidden', { status: 403 });
  await prisma.post.delete({ where: { id: params.id } });
  return new Response(null, { status: 204 });
}


