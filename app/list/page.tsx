import DonationList from '@/components/donation-list';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: '投喂墙',
  description: '看看大家的投喂记录',
};

export default function ListPage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      <div className="container mx-auto px-4 py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 mb-8">
          <ArrowLeft className="w-4 h-4" />
          返回投喂小站
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-gray-900 dark:text-zinc-100">投喂墙</h1>
          <p className="text-gray-600 dark:text-zinc-400">这里记录着每一份温柔的支持</p>
        </div>

        <DonationList merge={true} />
      </div>
    </main>
  );
}
