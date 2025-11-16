import './globals.css';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getAnonId } from '@/lib/session';

export const metadata: Metadata = {
  title: '微信公号商品发布',
  description: '发布商品信息，查看与评论'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  getAnonId(cookies());

  return (
    <html lang="zh-CN">
      <body className="min-h-screen">
        <div className="mx-auto max-w-3xl p-4">
          <header className="mb-6 flex items-center justify-between">
            <h1 className="text-xl font-semibold">微信公号商品发布</h1>
            <nav className="text-sm space-x-4">
              <a href="/">首页</a>
              <a href="/post/new">发布</a>
            </nav>
          </header>
          {children}
          <footer className="mt-10 text-center text-xs text-gray-500">
            由 Next.js + Prisma + MySQL 提供支持
          </footer>
        </div>
      </body>
    </html>
  );
}


