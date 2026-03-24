import Link from "next/link";
import Image from "next/image";
import {
  Megaphone,
  Mail,
  ArrowRight,
  BarChart3,
  CalendarDays,
  Sparkles,
  Users,
  PenSquare,
  Newspaper,
  Rss,
  FileText,
  Send,
  Zap,
} from "lucide-react";

const MODULES = [
  {
    id: "content",
    title: "Content Studio",
    description:
      "Planifiez et générez vos publications LinkedIn avec l'IA.",
    icon: Megaphone,
    color: "#8E44AD",
    gradient: "from-[#8E44AD] to-[#6C3483]",
    href: "/content",
    features: [
      { icon: BarChart3, label: "Dashboard" },
      { icon: CalendarDays, label: "Planificateur" },
      { icon: Sparkles, label: "Générateur IA" },
    ],
    stats: [
      { label: "Posts", value: "12" },
      { label: "Impressions", value: "8.4K" },
      { label: "Engagement", value: "3.2%" },
    ],
  },
  {
    id: "newsletter",
    title: "Newsletter Studio",
    description:
      "Créez et envoyez vos newsletters B2B/B2C avec Brevo.",
    icon: Mail,
    color: "#2E86C1",
    gradient: "from-[#2E86C1] to-[#1B4F72]",
    href: "/newsletter",
    features: [
      { icon: Users, label: "Contacts" },
      { icon: PenSquare, label: "Éditeur" },
      { icon: Send, label: "Envoi Brevo" },
    ],
    stats: [
      { label: "Contacts", value: "1.2K" },
      { label: "Ouverture", value: "33%" },
      { label: "Envoyées", value: "8" },
    ],
  },
  {
    id: "blog",
    title: "Blog Studio",
    description:
      "Veille automatisée, rédaction SEO et digests internes.",
    icon: Newspaper,
    color: "#27AE60",
    gradient: "from-[#27AE60] to-[#1E8449]",
    href: "/blog",
    features: [
      { icon: Rss, label: "Veille RSS" },
      { icon: FileText, label: "Rédaction IA" },
      { icon: Send, label: "Digest" },
    ],
    stats: [
      { label: "Articles", value: "2" },
      { label: "Sources", value: "10" },
      { label: "Evergreen", value: "15" },
    ],
  },
];

const QUICK_ACTIONS = [
  { href: "/content/generator", icon: Sparkles, label: "Générer un post", color: "#8E44AD" },
  { href: "/newsletter/editor", icon: PenSquare, label: "Créer une newsletter", color: "#2E86C1" },
  { href: "/blog/editor", icon: FileText, label: "Rédiger un article", color: "#27AE60" },
  { href: "/content/planner", icon: CalendarDays, label: "Voir le planning", color: "#1B4F72" },
  { href: "/newsletter/contacts", icon: Users, label: "Gérer les contacts", color: "#2E86C1" },
  { href: "/blog/veille", icon: Rss, label: "Voir la veille", color: "#27AE60" },
];

export default function HubPage() {
  return (
    <div className="space-y-10">
      {/* Hero Header */}
      <div
        className="relative overflow-hidden rounded-2xl"
        style={{
          background: "linear-gradient(135deg, #1B4F72 0%, #2E86C1 50%, #27AE60 100%)",
        }}
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white/20 blur-3xl -translate-y-1/2 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-white/15 blur-2xl translate-y-1/3 -translate-x-1/4" />
        </div>
        <div className="relative px-8 py-12 text-center">
          <div className="flex items-center justify-center mb-5">
            <div className="bg-white rounded-2xl px-6 py-3 shadow-lg">
              <Image
                src="/logo-dap.png"
                alt="DAP"
                width={180}
                height={46}
              />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
            Marketing Hub
          </h1>
          <p className="text-white/70 max-w-md mx-auto">
            Tous vos outils marketing centralisés en un seul endroit
          </p>
        </div>
      </div>

      {/* Module Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {MODULES.map((module) => (
          <Link
            key={module.id}
            href={module.href}
            className="group relative rounded-2xl border border-gray-100 bg-white overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 duration-300"
          >
            {/* Color top bar */}
            <div
              className={`h-1.5 bg-gradient-to-r ${module.gradient}`}
            />

            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${module.color}12` }}
                  >
                    <module.icon
                      size={22}
                      style={{ color: module.color }}
                    />
                  </div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {module.title}
                  </h2>
                </div>
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ backgroundColor: `${module.color}12` }}
                >
                  <ArrowRight
                    size={16}
                    style={{ color: module.color }}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-gray-500 mb-5 leading-relaxed">
                {module.description}
              </p>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 mb-5">
                {module.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl p-3 text-center"
                    style={{ backgroundColor: `${module.color}08` }}
                  >
                    <div
                      className="text-xl font-bold"
                      style={{ color: module.color }}
                    >
                      {stat.value}
                    </div>
                    <div className="text-[11px] text-gray-500 font-medium mt-0.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Features */}
              <div className="flex flex-wrap gap-1.5">
                {module.features.map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-gray-600 bg-gray-50 border border-gray-100"
                  >
                    <Icon size={12} className="text-gray-400" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Zap size={16} className="text-gray-400" />
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
            Actions rapides
          </h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {QUICK_ACTIONS.map(({ href, icon: Icon, label, color }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col items-center gap-2.5 rounded-xl border border-gray-100 bg-white p-4 text-center transition-all hover:shadow-md hover:border-gray-200 hover:-translate-y-0.5 duration-200"
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors"
                style={{ backgroundColor: `${color}10` }}
              >
                <Icon size={18} style={{ color }} />
              </div>
              <span className="text-xs font-medium text-gray-600 leading-tight">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-gray-300 pb-6">
        Degauquier &amp; Partners — Groupe de courtage en assurances
      </div>
    </div>
  );
}
