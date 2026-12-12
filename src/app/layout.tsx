import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: '云隐仙途 · 云隐宗',
  description: '踏入仙山云海，在云隐宗修习功法、寻访故人，解开星盘破碎之谜。',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#10272d' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN">
    <head>
      <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/fonts/brush.woff2" />
      <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/fonts/serif.woff2" />
      <link rel="preload" as="image" href="/art/cloud-mountain.jpg" fetchPriority="high" />
      <link rel="preload" as="image" href="/art/items.webp" />
    </head>
    <body>{children}</body>
  </html>;
}
