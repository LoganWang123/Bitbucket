import { prisma } from '@/lib/prisma';
import { getAnonId } from '@/lib/session';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';

async function updatePost(postId: string, formData: FormData) {
  'use server';
  const title = String(formData.get('title') || '').trim();
  const imageUrl = String(formData.get('imageUrl') || '').trim() || null;
  const phone = String(formData.get('phone') || '').trim();
  const description = String(formData.get('description') || '').trim();
  const priceStr = String(formData.get('price') || '').trim();
  const qrUrl = String(formData.get('qrUrl') || '').trim() || null;
  const nickname = String(formData.get('nickname') || '').trim() || null;

  const sessionId = getAnonId(cookies());
  if (!sessionId) throw new Error('缺少会话');
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) notFound();
  if (post.sessionId !== sessionId) throw new Error('无权限');

  if (!title || !phone || !description || !priceStr) {
    throw new Error('必填项不能为空');
  }
  const price = Number(priceStr);
  if (Number.isNaN(price) || price < 0) {
    throw new Error('价格不合法');
  }

  await prisma.post.update({
    where: { id: postId },
    data: { title, imageUrl, phone, description, price, qrUrl, nickname }
  });
  redirect(`/post/${postId}`);
}

export default async function EditPage({ params }: { params: { id: string } }) {
  const sessionId = getAnonId(cookies());
  const post = await prisma.post.findUnique({ where: { id: params.id } });
  if (!post) notFound();
  if (!sessionId || sessionId !== post.sessionId) {
    notFound();
  }

  return (
    <main className="rounded-lg border bg-white p-4 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">编辑商品</h2>
      <form action={updatePost.bind(null, post.id)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">商品名称 *</label>
          <input name="title" defaultValue={post.title} className="mt-1 w-full rounded border p-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium">商品图片 URL</label>
          <input name="imageUrl" defaultValue={post.imageUrl ?? ''} className="mt-1 w-full rounded border p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">联系电话 *</label>
          <input name="phone" defaultValue={post.phone} className="mt-1 w-full rounded border p-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium">商品描述 *</label>
          <textarea name="description" defaultValue={post.description} className="mt-1 w-full rounded border p-2" rows={5} required />
        </div>
        <div>
          <label className="block text-sm font-medium">商品价格(元) *</label>
          <input name="price" type="number" step="0.01" min="0" defaultValue={post.price.toString()} className="mt-1 w-full rounded border p-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium">商家二维码 URL</label>
          <input name="qrUrl" defaultValue={post.qrUrl ?? ''} className="mt-1 w-full rounded border p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">昵称（可选）</label>
          <input name="nickname" defaultValue={post.nickname ?? ''} className="mt-1 w-full rounded border p-2" />
        </div>
        <div className="pt-2">
          <button className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">保存</button>
        </div>
      </form>
    </main>
  );
}


