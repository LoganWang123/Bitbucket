export const dynamic = 'force-dynamic';
export const revalidate = 0;
import { prisma } from '@/lib/prisma';
import Image from 'next/image';
import Link from 'next/link';

export default async function Home() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return (
    <main className="space-y-4">
      {posts.length === 0 ? (
        <p className="text-sm text-gray-600">还没有内容，去发布第一个吧～</p>
      ) : (
        <ul className="space-y-4">
          {posts.map((p) => (
            <li key={p.id} className="rounded-lg border bg-white p-4 shadow-sm">
              <div className="flex gap-4">
                {p.imageUrl ? (
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded">
                    <Image
                      src={p.imageUrl}
                      alt={p.title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                ) : null}
                <div className="min-w-0 flex-1">
                  <Link href={`/post/${p.id}`} className="text-lg font-medium">
                    {p.title} <span className="text-sm text-gray-500">￥{p.price.toString()}</span>
                  </Link>
                  <p className="mt-1 line-clamp-2 text-sm text-gray-700">{p.description}</p>
                  <div className="mt-2 text-xs text-gray-500">
                    {new Date(p.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}


