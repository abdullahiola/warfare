'use client';

import { NewsHeadline } from '@/lib/types';
import { ExternalLink } from 'lucide-react';

interface NewsHeadlinesProps {
  data: NewsHeadline[];
}

export default function NewsHeadlines({ data }: NewsHeadlinesProps) {
  const sortedNews = [...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
      <div className="p-4 border-b border-slate-700 bg-slate-800">
        <h3 className="font-semibold text-slate-100">Latest News</h3>
        <p className="text-xs text-slate-400">{data.length} headlines</p>
      </div>

      <div className="divide-y divide-slate-700">
        {sortedNews.map((headline) => (
          <a
            key={headline.id}
            href={headline.link}
            className="block p-4 hover:bg-slate-800 transition-colors group"
          >
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-100 group-hover:text-slate-50 line-clamp-2">
                  {headline.title}
                </p>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1">{headline.summary}</p>
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className="text-slate-500">{headline.source}</span>
                  <span className="text-slate-600">{new Date(headline.date).toLocaleDateString()}</span>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-600 group-hover:text-slate-400 flex-shrink-0 mt-1" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
