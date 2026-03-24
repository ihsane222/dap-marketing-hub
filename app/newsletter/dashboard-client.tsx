"use client";

import {
  Users,
  Send,
  Eye,
  MousePointerClick,
  UserMinus,
  Calendar,
  Mail,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Cell,
} from "recharts";
import KpiCard from "@/components/kpi-card";
import { SEGMENT_COLORS, type Segment } from "@/lib/newsletter/types";
import { formatDate, formatPercent } from "@/lib/utils";

interface TableRow {
  id: string;
  date: string;
  objet: string;
  segment: Segment;
  envoyes: number;
  tauxOuverture: number;
  tauxClic: number;
  desabonnes: number;
}

interface DashboardClientProps {
  totalActifs: number;
  b2cCount: number;
  b2bCount: number;
  newslettersEnvoyeesCeMois: number;
  tauxOuvertureMoyen: number;
  tauxClicMoyen: number;
  trendOuverture?: number;
  trendClic?: number;
  desabonnementsCeMois: number;
  prochaineDate: string | null;
  prochaineSegment: Segment | null;
  chartData: { mois: string; ouverture: number; clic: number }[];
  segmentData: { segment: string; ouverture: number }[];
  tableData: TableRow[];
}

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span
      style={{ backgroundColor: `${color}26`, color }}
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
    >
      {label}
    </span>
  );
}

const SEGMENT_BAR_COLORS: Record<string, string> = {
  B2B: "#E67E22",
  B2C: "#2E86C1",
  Tous: "#1B4F72",
};

export default function DashboardClient({
  totalActifs,
  b2cCount,
  b2bCount,
  newslettersEnvoyeesCeMois,
  tauxOuvertureMoyen,
  tauxClicMoyen,
  trendOuverture,
  trendClic,
  desabonnementsCeMois,
  prochaineDate,
  prochaineSegment,
  chartData,
  segmentData,
  tableData,
}: DashboardClientProps) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div
        className="relative overflow-hidden rounded-2xl"
        style={{
          background: "linear-gradient(135deg, #1B4F72 0%, #2E86C1 100%)",
        }}
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-8 w-64 h-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-0 left-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
        </div>
        <div className="relative px-8 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Newsletter Studio
            </h1>
          </div>
          <p className="text-white/80 text-sm ml-[52px]">
            Performance de vos newsletters
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          title="Contacts actifs"
          value={totalActifs}
          icon={Users}
          subtitle={`${b2cCount} B2C \u00b7 ${b2bCount} B2B`}
        />
        <KpiCard
          title="Envoyées ce mois"
          value={newslettersEnvoyeesCeMois}
          icon={Send}
        />
        <KpiCard
          title="Taux d'ouverture"
          value={formatPercent(tauxOuvertureMoyen)}
          icon={Eye}
          trend={trendOuverture}
        />
        <KpiCard
          title="Taux de clic"
          value={formatPercent(tauxClicMoyen)}
          icon={MousePointerClick}
          trend={trendClic}
        />
        <KpiCard
          title="Désabonnements"
          value={desabonnementsCeMois}
          icon={UserMinus}
          subtitle="ce mois"
        />
        <KpiCard
          title="Prochaine newsletter"
          value={prochaineDate ? formatDate(prochaineDate) : "—"}
          icon={Calendar}
          subtitle={prochaineSegment ?? undefined}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart */}
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-dap-text mb-4">
            Taux d'ouverture et de clic
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis
                  dataKey="mois"
                  tick={{ fontSize: 12, fill: "#6B7280" }}
                  axisLine={{ stroke: "#E5E7EB" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#6B7280" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #E5E7EB",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    fontSize: "13px",
                  }}
                  formatter={(value: number) => [`${value}%`]}
                />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                />
                <Line
                  type="monotone"
                  dataKey="ouverture"
                  name="Ouverture"
                  stroke="#2E86C1"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#2E86C1" }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="clic"
                  name="Clic"
                  stroke="#27AE60"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#27AE60" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-dap-text mb-4">
            Performance par segment
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={segmentData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis
                  dataKey="segment"
                  tick={{ fontSize: 12, fill: "#6B7280" }}
                  axisLine={{ stroke: "#E5E7EB" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#6B7280" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #E5E7EB",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    fontSize: "13px",
                  }}
                  formatter={(value: number) => [`${value}%`, "Ouverture"]}
                />
                <Bar dataKey="ouverture" name="Taux d'ouverture" radius={[6, 6, 0, 0]}>
                  {segmentData.map((entry) => (
                    <Cell
                      key={entry.segment}
                      fill={SEGMENT_BAR_COLORS[entry.segment] ?? "#1B4F72"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-dap-text">
            Dernières newsletters
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Objet</th>
                <th className="px-6 py-3">Segment</th>
                <th className="px-6 py-3 text-right">Envoyés</th>
                <th className="px-6 py-3 text-right">Ouverts</th>
                <th className="px-6 py-3 text-right">Cliqués</th>
                <th className="px-6 py-3 text-right">Désabo.</th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, i) => (
                <tr
                  key={row.id}
                  className={`border-b border-gray-50 transition-colors hover:bg-gray-50 ${
                    i % 2 === 1 ? "bg-gray-50/50" : ""
                  }`}
                >
                  <td className="px-6 py-3 text-gray-500 whitespace-nowrap">
                    {formatDate(row.date)}
                  </td>
                  <td className="px-6 py-3 font-medium text-dap-text max-w-xs truncate">
                    {row.objet}
                  </td>
                  <td className="px-6 py-3">
                    <Badge
                      label={row.segment}
                      color={SEGMENT_COLORS[row.segment]}
                    />
                  </td>
                  <td className="px-6 py-3 text-right text-gray-600 tabular-nums">
                    {row.envoyes.toLocaleString("fr-BE")}
                  </td>
                  <td className="px-6 py-3 text-right text-gray-600 tabular-nums">
                    {formatPercent(row.tauxOuverture)}
                  </td>
                  <td className="px-6 py-3 text-right text-gray-600 tabular-nums">
                    {formatPercent(row.tauxClic)}
                  </td>
                  <td className="px-6 py-3 text-right text-gray-600 tabular-nums">
                    {row.desabonnes}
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
