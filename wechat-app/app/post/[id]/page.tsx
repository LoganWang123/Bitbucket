import { prisma } from '@/lib/prisma';
import { getAnonId } from '@/lib/session';
import Image from 'next/image';
import { notFound, redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import Link from 'next/link';

async function addComment(postId: string, formData: FormData) {
  'use server';
  const content = String(formData.get('content') || '').trim();
  const nickname = String(formData.get('nickname') || '').trim() || null;
  if (!content) throw new Error('评论内容不能为空');
  const sessionId = getAnonId(cookies());
  if (!sessionId) throw new Error('缺少会话');
  await prisma.comment.create({ data: { postId, content, sessionId, nickname } });
}

async function deletePost(postId: string) {
  'use server';
  const sessionId = getAnonId(cookies());
  if (!sessionId) throw new Error('缺少会话');
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) notFound();
  if (post.sessionId !== sessionId) throw new Error('无权限');
  await prisma.post.delete({ where: { id: postId } });
  redirect('/');
}

export default async function PostDetail({ params }: { params: { id: string } }) {
  const post = await prisma.post.findUnique({
    where: { id: params.id },
    include: { comments: { orderBy: { createdAt: 'desc' } } }
  });
  if (!post) notFound();
  const mySession = getAnonId(cookies());
  const isOwner = mySession && mySession === post.sessionId;

  return (
    <main className="space-y-4">
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <div className="flex gap-4">
          {post.imageUrl ? (
            <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded">
              <Image
                src={post.imageUrl}
                alt={post.title}
                fill
                sizes="144px"
                className="object-cover"
              />
            </div>
          ) : null}
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold">
              {post.title} <span className="text-base text-gray-500">￥{post.price.toString()}</span>
            </h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-gray-800">{post.description}</p>
            <div className="mt-3 text-sm">
              <div>联系电话：<span className="font-medium">{post.phone}</span></div>
              {post.nickname ? <div>发布者：{post.nickname}</div> : null}
            </div>
            <div className="mt-3 text-xs text-gray-500">{new Date(post.createdAt).toLocaleString()}</div>
            {isOwner ? (
              <div className="mt-4 flex items-center gap-3 text-sm">
                <Link href={`/post/${post.id}/edit`} className="rounded bg-amber-500 px-3 py-1 text-white hover:bg-amber-600">编辑</Link>
                <form action={deletePost.bind(null, post.id)}>
                  <button className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700">删除</button>
                </form>
              </div>
            ) : null}
          </div>
        </div>
        {post.qrUrl ? (
          <div className="mt-4">
            <div className="text-sm font-medium">商家二维码</div>
            <div className="relative mt-2 h-40 w-40 overflow-hidden rounded border">
              <Image
                src={post.qrUrl}
                alt="商家二维码"
                fill
                sizes="160px"
                className="object-contain bg-white"
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <h3 className="mb-3 text-lg font-semibold">评论</h3>
        <form action={addComment.bind(null, post.id)} className="space-y-3">
          <textarea name="content" className="w-full rounded border p-2" rows={3} placeholder="说点什么..." />
          <div className="flex items-center gap-3">
            <input name="nickname" className="w-40 rounded border p-2" placeholder="昵称（可选）" />
            <button className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">发布评论</button>
          </div>
        </form>
        <ul className="mt-4 space-y-3">
          {post.comments.map((c) => (
            <li key={c.id} className="rounded border p-2">
              <div className="text-sm whitespace-pre-wrap">{c.content}</div>
              <div className="mt-1 text-xs text-gray-500 flex justify-between">
                <span>{c.nickname || '匿名'}</span>
                <span>{new Date(c.createdAt).toLocaleString()}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}


