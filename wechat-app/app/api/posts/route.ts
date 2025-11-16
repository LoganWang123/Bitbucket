import { prisma } from '@/lib/prisma';
import { getOrCreateAnonId } from '@/lib/session';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export async function GET() {
  const items = await prisma.post.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50
  });
  return Response.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return new Response('Invalid JSON', { status: 400 });
  const { title, imageUrl, phone, description, price, qrUrl, nickname } = body;
  if (!title || !phone || !description || price == null) {
    return new Response('Missing fields', { status: 400 });
  }
  const sessionId = getOrCreateAnonId(cookies());
  const created = await prisma.post.create({
    data: {
      title: String(title),
      imageUrl: imageUrl ? String(imageUrl) : null,
      phone: String(phone),
      description: String(description),
      price: Number(price),
      qrUrl: qrUrl ? String(qrUrl) : null,
      nickname: nickname ? String(nickname) : null,
      sessionId
    }
  });
  return Response.json(created, { status: 201 });
}


