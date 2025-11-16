import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getOrCreateAnonId } from '@/lib/session';
import { cookies } from 'next/headers';
import Uploader from '@/components/Uploader';

async function createPost(formData: FormData) {
  'use server';
  const title = String(formData.get('title') || '').trim();
  const imageUrl = String(formData.get('imageUrl') || '').trim() || null;
  const phone = String(formData.get('phone') || '').trim();
  const description = String(formData.get('description') || '').trim();
  const priceStr = String(formData.get('price') || '').trim();
  const qrUrl = String(formData.get('qrUrl') || '').trim() || null;
  const nickname = String(formData.get('nickname') || '').trim() || null;

  if (!title || !phone || !description || !priceStr) {
    throw new Error('必填项不能为空');
  }
  const price = Number(priceStr);
  if (Number.isNaN(price) || price < 0) {
    throw new Error('价格不合法');
  }

  const sessionId = getOrCreateAnonId(cookies());
  const post = await prisma.post.create({
    data: { title, imageUrl, phone, description, price, qrUrl, sessionId, nickname }
  });
  redirect(`/post/${post.id}`);
}

export default function NewPostPage() {
  return (
    <main className="rounded-lg border bg-white p-4 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">发布商品</h2>
      <form action={createPost} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">商品名称 *</label>
          <input name="title" className="mt-1 w-full rounded border p-2" required />
        </div>
        <Uploader label="商品图片（≤2MB）" name="imageUrl" kind="product" />
        <div>
          <label className="block text-sm font-medium">联系电话 *</label>
          <input name="phone" className="mt-1 w-full rounded border p-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium">商品描述 *</label>
          <textarea name="description" className="mt-1 w-full rounded border p-2" rows={5} required />
        </div>
        <div>
          <label className="block text-sm font-medium">商品价格(元) *</label>
          <input name="price" type="number" step="0.01" min="0" className="mt-1 w-full rounded border p-2" required />
        </div>
        <Uploader label="商家二维码（≤2MB）" name="qrUrl" kind="qr" />
        <div>
          <label className="block text-sm font-medium">昵称（可选）</label>
          <input name="nickname" className="mt-1 w-full rounded border p-2" placeholder="展示给他人的署名" />
        </div>
        <div className="pt-2">
          <button className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">发布</button>
        </div>
      </form>
    </main>
  );
}


