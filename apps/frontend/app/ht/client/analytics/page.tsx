'use client';

import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, DollarSign, Calendar, Download } from 'lucide-react';

export default function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    setTimeout(() => setLoading(false), 1000);
  }, [timeRange]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-50">Analytics</h1>
          <p className="mt-1 text-sm text-slate-400">
            Swiv pèfòmans kampay marketing ou yo
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Time Range Selector */}
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          >
            <option value="7d">7 dènye jou</option>
            <option value="30d">30 dènye jou</option>
            <option value="90d">90 dènye jou</option>
          </select>

          {/* Export Button */}
          <button className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-100 hover:border-emerald-400 hover:text-emerald-300">
            <Download className="h-4 w-4" />
            Eksporte
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          {
            label: 'Total Posts',
            value: '847',
            change: '+12.5%',
            icon: BarChart3,
            color: 'emerald',
          },
          {
            label: 'Engagement',
            value: '24.8K',
            change: '+8.2%',
            icon: TrendingUp,
            color: 'blue',
          },
          {
            label: 'Leads',
            value: '1,284',
            change: '+15.3%',
            icon: Users,
            color: 'purple',
          },
          {
            label: 'Revenue',
            value: '$12,450',
            change: '+23.1%',
            icon: DollarSign,
            color: 'yellow',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
          >
            <div className="flex items-center justify-between">
              <kpi.icon className={`h-5 w-5 text-${kpi.color}-400`} />
              <span className="text-xs text-emerald-400">{kpi.change}</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-50">{kpi.value}</p>
            <p className="mt-1 text-xs text-slate-400">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Engagement Chart */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h3 className="text-sm font-semibold text-slate-50">
            Engagement Over Time
          </h3>
          <div className="mt-4 h-64 rounded-lg bg-slate-950/60 p-4">
            {/* Simple bar chart visualization */}
            <div className="flex h-full items-end justify-between gap-2">
              {[45, 62, 58, 71, 68, 84, 92, 88, 95, 103, 98, 112, 108, 125].map(
                (value, i) => (
                  <div
                    key={i}
                    className="w-full rounded-t-sm bg-gradient-to-t from-emerald-600 to-emerald-400"
                    style={{ height: `${(value / 125) * 100}%` }}
                    title={`Day ${i + 1}: ${value}`}
                  />
                )
              )}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
            <span>14 dènye jou</span>
            <span>125 max engagement</span>
          </div>
        </div>

        {/* Platform Distribution */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h3 className="text-sm font-semibold text-slate-50">
            Performance by Platform
          </h3>
          <div className="mt-6 space-y-4">
            {[
              { platform: 'Facebook', posts: 284, engagement: '8.2K', color: 'blue' },
              { platform: 'Instagram', posts: 256, engagement: '7.1K', color: 'purple' },
              { platform: 'TikTok', posts: 187, engagement: '6.8K', color: 'pink' },
              { platform: 'Twitter', posts: 120, engagement: '2.7K', color: 'cyan' },
            ].map((item) => (
              <div key={item.platform}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-100">{item.platform}</span>
                  <span className="text-slate-400">{item.posts} posts</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full bg-${item.color}-500`}
                      style={{ width: `${(item.posts / 284) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-emerald-400">{item.engagement}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Content */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
        <h3 className="text-sm font-semibold text-slate-50">Top Performing Content</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-800 text-xs text-slate-400">
              <tr>
                <th className="pb-3 text-left font-medium">Content</th>
                <th className="pb-3 text-left font-medium">Platform</th>
                <th className="pb-3 text-right font-medium">Views</th>
                <th className="pb-3 text-right font-medium">Engagement</th>
                <th className="pb-3 text-right font-medium">Clicks</th>
                <th className="pb-3 text-right font-medium">Conversions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {[
                {
                  title: 'Kafe Ayisyen Òganik - Pwodwi Lokal',
                  platform: 'Facebook',
                  views: '12.4K',
                  engagement: '2.8K',
                  clicks: '847',
                  conversions: '124',
                },
                {
                  title: 'Atizana Ayisyen pou Eksportasyon',
                  platform: 'Instagram',
                  views: '9.2K',
                  engagement: '2.1K',
                  clicks: '623',
                  conversions: '98',
                },
                {
                  title: 'Pikliz Premium - Gou Tradisyonèl',
                  platform: 'TikTok',
                  views: '15.7K',
                  engagement: '3.2K',
                  clicks: '1.2K',
                  conversions: '187',
                },
              ].map((item, i) => (
                <tr key={i} className="text-slate-300 hover:bg-slate-800/50">
                  <td className="py-3">
                    <div>
                      <p className="font-medium text-slate-100">{item.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">2 jou pase</p>
                    </div>
                  </td>
                  <td className="py-3">
                    <span className="rounded-full bg-slate-800 px-2 py-1 text-xs">
                      {item.platform}
                    </span>
                  </td>
                  <td className="py-3 text-right">{item.views}</td>
                  <td className="py-3 text-right text-emerald-400">{item.engagement}</td>
                  <td className="py-3 text-right">{item.clicks}</td>
                  <td className="py-3 text-right text-yellow-400">{item.conversions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insights */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
        <h3 className="text-sm font-semibold text-slate-50">AI Insights</h3>
        <div className="mt-4 space-y-3">
          {[
            {
              type: 'success',
              message: 'Posts avèk "pwodwi lokal" gen 23% plis engagement',
            },
            {
              type: 'info',
              message: 'Meyè tan pou poste: 9am-11am (GMT-5)',
            },
            {
              type: 'warning',
              message: 'Engagement bese 15% sou Twitter - konsidere chanje strategy',
            },
          ].map((insight, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 rounded-lg border p-3 ${
                insight.type === 'success'
                  ? 'border-emerald-800 bg-emerald-900/20'
                  : insight.type === 'warning'
                  ? 'border-yellow-800 bg-yellow-900/20'
                  : 'border-blue-800 bg-blue-900/20'
              }`}
            >
              <div
                className={`mt-0.5 h-2 w-2 rounded-full ${
                  insight.type === 'success'
                    ? 'bg-emerald-400'
                    : insight.type === 'warning'
                    ? 'bg-yellow-400'
                    : 'bg-blue-400'
                }`}
              />
              <p className="text-xs text-slate-300">{insight.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
