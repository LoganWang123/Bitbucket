"use client";

import { useState } from 'react';

type Props = {
  label: string;
  name: string; // 对应表单里的隐藏 input 名称
  kind?: 'product' | 'qr';
};

export default function Uploader({ label, name, kind = 'product' }: Props) {
  const [url, setUrl] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>('');

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('请选择图片文件');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('图片不能超过 10MB');
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', kind);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      const data = (await res.json()) as { url: string };
      setUrl(data.url);
    } catch (err: any) {
      setError(err?.message || '上传失败');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium">{label}</label>
      <div className="mt-1 flex items-center gap-3">
        <input type="file" accept="image/*" onChange={onFileChange} />
        {busy ? <span className="text-xs text-gray-500">上传中...</span> : null}
      </div>
      {url ? (
        <div className="mt-2 text-xs break-all">
          <span className="text-green-700">已上传：</span>
          <a href={url} target="_blank" rel="noreferrer" className="underline">
            {url}
          </a>
        </div>
      ) : null}
      {error ? <div className="mt-1 text-xs text-red-600">{error}</div> : null}
      <input type="hidden" name={name} value={url} />
    </div>
  );
}


