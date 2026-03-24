"use client";

import {
  FileText,
  Eye,
  TrendingUp,
  Heart,
  UserPlus,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Megaphone,
} from "lucide-react";
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
  Area,
  AreaChart,
} from "recharts";
import type { Post, Pilier, StatutPost } from "@/lib/content/types";
import { PILIER_COLORS, STATUT_COLORS } from "@/lib/content/types";
import { formatNumber, formatDate, truncate } from "@/lib/utils";

// === Types props ===

interface KPIs {
  postsCount: number;
  impressionsTotal: number;
  engagementRate: number;
  bestPost: { titre: string; likes: number };
  newFollowers: number;
  postsBrouillon: number;
}

interface Trends {
  posts: number;
  impressions: number;
  engagement: number;
  followers: number;
}

interface RecentPost extends Post {
  impressions: number;
  engagementPct: number | null;
}

interface PillarChartEntry {
  pilier: string;
  engagement: number;
  color: string;
}

interface ImpressionChartEntry {
  date: string;
  impressions: number;
}

interface DashboardClientProps {
  kpis: KPIs;
  trends: Trends;
  impressionsChartData: ImpressionChartEntry[];
  pillarChartData: PillarChartEntry[];
  recentPosts: RecentPost[];
}

// === Badge inline ===

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span
      style={{ backgroundColor: `${color}20`, color }}
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap"
    >
      {label}
    </span>
  );
}

// === Trend badge ===

function TrendBadge({ value }: { value: number }) {
  if (value === 0) return null;
  const positive = value > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-medium ${
        positive ? "text-emerald-600" : "text-red-500"
      }`}
    >
      {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
      {positive ? "+" : ""}
      {value}%
    </span>
  );
}

// === KPI Card ===

function KpiCard({
  icon: Icon,
  title,
  value,
  trend,
  iconColor,
}: {
  icon: React.ElementType;
  title: string;
  value: string;
  trend?: number;
  iconColor: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${iconColor}15` }}
        >
          <Icon size={16} style={{ color: iconColor }} />
        </div>
        {trend !== undefined && <TrendBadge value={trend} />}
      </div>
      <p className="text-sm text-gray-500 leading-tight">{title}</p>
      <p className="text-2xl font-semibold text-gray-900 tracking-tight">{value}</p>
    </div>
  );
}

// === Composant principal ===

export function DashboardClient({
  kpis,
  trends,
  impressionsChartData,
  pillarChartData,
  recentPosts,
}: DashboardClientProps) {
  const shortDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-BE", { day: "numeric", month: "short" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        className="relative overflow-hidden rounded-2xl"
        style={{
          background: "linear-gradient(135deg, #1B4F72 0%, #8E44AD 100%)",
        }}
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-8 w-64 h-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-0 left-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
        </div>
        <div className="relative px-8 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Megaphone className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Content Studio
            </h1>
          </div>
          <p className="text-white/80 text-sm ml-[52px]">
            Vue d&apos;ensemble des performances LinkedIn
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          icon={FileText}
          title="Posts ce mois"
          value={kpis.postsCount.toString()}
          trend={trends.posts}
          iconColor="#2E86C1"
        />
        <KpiCard
          icon={Eye}
          title="Impressions totales"
          value={formatNumber(kpis.impressionsTotal)}
          trend={trends.impressions}
          iconColor="#1B4F72"
        />
        <KpiCard
          icon={TrendingUp}
          title="Engagement moyen"
          value={`${kpis.engagementRate}%`}
          trend={trends.engagement}
          iconColor="#27AE60"
        />
        <KpiCard
          icon={Heart}
          title="Meilleur post"
          value={`${kpis.bestPost.likes} likes`}
          iconColor="#E74C3C"
        />
        <KpiCard
          icon={UserPlus}
          title="Nouveaux followers"
          value={`+${kpis.newFollowers}`}
          trend={trends.followers}
          iconColor="#8E44AD"
        />
        <KpiCard
          icon={Clock}
          title="Posts en attente"
          value={kpis.postsBrouillon.toString()}
          iconColor="#E67E22"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Line / Area chart: Impressions */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">
            Évolution des impressions
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={impressionsChartData}>
              <defs>
                <linearGradient id="impressionGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2E86C1" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#2E86C1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                tickFormatter={shortDate}
                tick={{ fontSize: 11, fill: "#9CA3AF" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#9CA3AF" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => formatNumber(v)}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                  fontSize: 12,
                }}
                formatter={(value: number) => [formatNumber(value), "Impressions"]}
                labelFormatter={shortDate}
              />
              <Area
                type="monotone"
                dataKey="impressions"
                stroke="#2E86C1"
                strokeWidth={2}
                fill="url(#impressionGrad)"
                dot={{ r: 3, fill: "#2E86C1", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "#2E86C1", strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Bar chart: Performance par pilier */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">
            Performance par pilier
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={pillarChartData} barSize={48}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis
                dataKey="pilier"
                tick={{ fontSize: 11, fill: "#9CA3AF" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#9CA3AF" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                  fontSize: 12,
                }}
                formatter={(value: number) => [`${value}%`, "Engagement"]}
              />
              <Bar dataKey="engagement" radius={[6, 6, 0, 0]}>
                {pillarChartData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-center gap-4 mt-2">
            {pillarChartData.map((entry) => (
              <div key={entry.pilier} className="flex items-center gap-1.5 text-xs text-gray-500">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                {entry.pilier}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Posts Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50">
          <h2 className="text-sm font-semibold text-gray-700">Derniers posts</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Pilier</th>
                <th className="px-5 py-3">Titre</th>
                <th className="px-5 py-3 hidden md:table-cell">Statut</th>
                <th className="px-5 py-3 hidden sm:table-cell text-right">Impressions</th>
                <th className="px-5 py-3 hidden sm:table-cell text-right">Engagement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentPosts.map((post, idx) => (
                <tr
                  key={post.id}
                  className={`cursor-pointer transition-colors hover:bg-gray-50 ${
                    idx % 2 === 0 ? "bg-white" : "bg-gray-50/40"
                  }`}
                  onClick={() => window.location.href = '/content/generator'}
                >
                  <td className="px-5 py-3 text-gray-500 whitespace-nowrap">
                    {formatDate(post.date)}
                  </td>
                  <td className="px-5 py-3">
                    <Badge
                      label={post.pilier}
                      color={PILIER_COLORS[post.pilier]}
                    />
                  </td>
                  <td className="px-5 py-3 text-gray-900 font-medium">
                    {truncate(post.titre, 45)}
                  </td>
                  <td className="px-5 py-3 hidden md:table-cell">
                    <Badge
                      label={post.statut}
                      color={STATUT_COLORS[post.statut]}
                    />
                  </td>
                  <td className="px-5 py-3 hidden sm:table-cell text-right text-gray-600 tabular-nums">
                    {post.impressions > 0 ? formatNumber(post.impressions) : "-"}
                  </td>
                  <td className="px-5 py-3 hidden sm:table-cell text-right text-gray-600 tabular-nums">
                    {post.engagementPct !== null ? `${post.engagementPct}%` : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
