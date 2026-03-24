"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Sparkles,
  BookOpen,
  Users,
  PenSquare,
  LayoutTemplate,
  Settings,
  Mail,
  Megaphone,
  Home,
  Menu,
  X,
  ChevronRight,
  Newspaper,
  Rss,
  FileText,
  Send,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavSection {
  id: string;
  label: string;
  icon: typeof Home;
  color: string;
  basePath: string;
  items: { href: string; label: string; icon: typeof Home }[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    id: "content",
    label: "Content Studio",
    icon: Megaphone,
    color: "#8E44AD",
    basePath: "/content",
    items: [
      { href: "/content", label: "Dashboard", icon: LayoutDashboard },
      { href: "/content/planner", label: "Planificateur", icon: CalendarDays },
      { href: "/content/generator", label: "Générateur", icon: Sparkles },
      { href: "/content/subjects", label: "Banque de sujets", icon: BookOpen },
    ],
  },
  {
    id: "newsletter",
    label: "Newsletter Studio",
    icon: Mail,
    color: "#2E86C1",
    basePath: "/newsletter",
    items: [
      { href: "/newsletter", label: "Dashboard", icon: LayoutDashboard },
      { href: "/newsletter/contacts", label: "Contacts", icon: Users },
      { href: "/newsletter/editor", label: "Éditeur", icon: PenSquare },
      { href: "/newsletter/templates", label: "Templates", icon: LayoutTemplate },
      { href: "/newsletter/setup", label: "Setup Brevo", icon: Settings },
    ],
  },
  {
    id: "blog",
    label: "Blog Studio",
    icon: Newspaper,
    color: "#27AE60",
    basePath: "/blog",
    items: [
      { href: "/blog", label: "Dashboard", icon: LayoutDashboard },
      { href: "/blog/veille", label: "Veille & Sources", icon: Rss },
      { href: "/blog/editor", label: "Éditeur", icon: PenSquare },
      { href: "/blog/articles", label: "Articles", icon: FileText },
      { href: "/blog/digest", label: "Digest interne", icon: Send },
      { href: "/blog/settings", label: "Paramètres", icon: Settings },
    ],
  },
];

function DapLogo({ collapsed }: { collapsed: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
      <Image
        src="/logo-dap.png"
        alt="DAP"
        width={120}
        height={30}
        className="shrink-0"
      />
      {!collapsed && (
        <span className="text-sm font-semibold text-dap-text whitespace-nowrap">
          Marketing Hub
        </span>
      )}
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(() => {
    // Auto-expand the section matching current path
    const initial = new Set<string>();
    for (const section of NAV_SECTIONS) {
      if (pathname.startsWith(section.basePath)) {
        initial.add(section.id);
      }
    }
    if (initial.size === 0) initial.add("content"); // default
    return initial;
  });

  useEffect(() => {
    for (const section of NAV_SECTIONS) {
      if (pathname.startsWith(section.basePath)) {
        setExpandedSections(prev => {
          if (prev.has(section.id)) return prev;
          const next = new Set(prev);
          next.add(section.id);
          return next;
        });
      }
    }
  }, [pathname]);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isActive = (href: string) =>
    href === "/content" || href === "/newsletter" || href === "/blog"
      ? pathname === href
      : pathname.startsWith(href);

  const navContent = () => (
    <nav className="flex flex-col gap-1 mt-4">
      {/* Hub Home */}
      <Link
        href="/"
        onClick={() => setMobileOpen(false)}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
          pathname === "/"
            ? "bg-dap-primary/10 text-dap-primary"
            : "text-gray-600 hover:bg-gray-100 hover:text-dap-text"
        )}
      >
        <Home size={20} className="shrink-0" />
        <span>Accueil</span>
      </Link>

      <div className="h-px bg-gray-200 my-2" />

      {/* Module sections */}
      {NAV_SECTIONS.map((section) => {
        const expanded = expandedSections.has(section.id);
        const sectionActive = pathname.startsWith(section.basePath);

        return (
          <div key={section.id}>
            <button
              aria-expanded={expanded}
              aria-label={`${section.label}`}
              onClick={() => toggleSection(section.id)}
              className={cn(
                "flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                sectionActive
                  ? "text-dap-text"
                  : "text-gray-500 hover:bg-gray-100 hover:text-dap-text"
              )}
            >
              <section.icon
                size={20}
                className="shrink-0"
                style={{ color: section.color }}
              />
              <span className="flex-1 text-left">{section.label}</span>
              <ChevronRight
                size={16}
                className={cn("text-gray-400 transition-transform duration-200", expanded && "rotate-90")}
              />
            </button>

            {expanded && (
              <div className="ml-4 flex flex-col gap-0.5 mt-0.5">
                {section.items.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive(href)
                        ? "bg-dap-primary/10 text-dap-primary"
                        : "text-gray-600 hover:bg-gray-100 hover:text-dap-text"
                    )}
                  >
                    <Icon size={18} className="shrink-0" />
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        className="fixed top-4 left-4 z-50 rounded-lg bg-white p-2 shadow-md border border-gray-200 lg:hidden"
        onClick={() => setMobileOpen((v) => !v)}
        aria-expanded={mobileOpen}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-gray-200 bg-white p-4 transition-transform duration-200 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <DapLogo collapsed={false} />
        <div className="flex-1 overflow-y-auto">{navContent()}</div>
        <div className="flex items-center gap-3 px-3 py-2 border-t border-gray-100 mt-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-dap-primary text-white text-sm font-semibold">
            M
          </div>
          <span className="text-sm font-medium text-dap-text">Matias</span>
        </div>
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:w-72 lg:flex-col lg:border-r lg:border-gray-200 lg:bg-white lg:p-4">
        <DapLogo collapsed={false} />
        <div className="flex-1 overflow-y-auto">{navContent()}</div>
        <div className="flex items-center gap-3 px-3 py-2 border-t border-gray-100 mt-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-dap-primary text-white text-sm font-semibold">
            M
          </div>
          <span className="text-sm font-medium text-dap-text">Matias</span>
        </div>
      </aside>
    </>
  );
}
