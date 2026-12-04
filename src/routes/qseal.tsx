import { ClientOnly, createFileRoute } from '@tanstack/react-router';
import { lazy, Suspense } from 'react';

const QSealApp = lazy(() => import('@/components/qseal/QSealApp'));

export const Route = createFileRoute('/qseal')({
  head: () => ({ meta: [
    { title: 'QSEAL — 独立抗量子资产金库' },
    { name: 'description', content: 'QSEAL 独立金库原型：创建本地身份、备份恢复短语并验证 SLH-DSA 资产授权。未经审计，请勿使用真实资金。' },
    { property: 'og:title', content: 'QSEAL — 独立抗量子资产金库' },
    { property: 'og:description', content: '保护资产授权的独立金库研究原型，本地签名与验证，非发射平台。未经审计。' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: QSealPage,
});

function QSealPage() {
  const fallback = <div className="qseal-app min-h-screen grid place-items-center"><span>QSEAL · 加载中</span></div>;
  return <ClientOnly fallback={fallback}><Suspense fallback={fallback}><QSealApp /></Suspense></ClientOnly>;
}
