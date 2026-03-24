"use client";

import { useState, useMemo } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Plus,
  X,
  FileEdit,
  CheckCircle2,
  Clock,
  Globe,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

import type { Post, Pilier, StatutPost, Cible, FormatPost, Langue } from "@/lib/content/types";
import { PILIER_COLORS, STATUT_COLORS } from "@/lib/content/types";
import { cn, MONTH_NAMES, DAY_NAMES, generateId } from "@/lib/utils";
import { MOCK_POSTS } from "@/lib/content/mock-data";

// ─── Constants ──────────────────────────────────────────────────────────────

const PILIERS: Pilier[] = ["Conseil Pratique", "Vie de DAP", "Décryptage"];
const STATUTS: StatutPost[] = ["brouillon", "validé", "programmé", "publié"];
const CIBLES: Cible[] = ["Particulier", "Indépendant", "PME", "Dirigeant"];
const FORMATS: FormatPost[] = ["Texte simple", "Carrousel", "Sondage", "Script vidéo"];
const LANGUES: Langue[] = ["FR", "NL", "EN"];
const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven"];
const CAL_DAY_HEADERS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const STATUT_ICONS: Record<StatutPost, React.ReactNode> = {
  brouillon: <FileEdit className="w-3 h-3" />,
  validé: <CheckCircle2 className="w-3 h-3" />,
  programmé: <Clock className="w-3 h-3" />,
  publié: <Globe className="w-3 h-3" />,
};

// ─── Draggable Post Card ────────────────────────────────────────────────────

function DraggablePostCard({
  post,
  onClick,
}: {
  post: Post;
  onClick: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: post.id });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "group relative rounded-md px-2 py-1.5 text-xs cursor-grab active:cursor-grabbing transition-all bg-white shadow-sm hover:shadow border border-gray-100",
        isDragging && "opacity-30"
      )}
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-md"
        style={{ backgroundColor: PILIER_COLORS[post.pilier] }}
      />
      <div className="pl-1.5 flex items-start justify-between gap-1">
        <span className="font-medium text-gray-800 line-clamp-2 leading-tight">
          {post.titre}
        </span>
        <span
          className="shrink-0 mt-0.5"
          style={{ color: STATUT_COLORS[post.statut] }}
          title={post.statut}
        >
          {STATUT_ICONS[post.statut]}
        </span>
      </div>
    </div>
  );
}

// ─── Overlay card for dragging ──────────────────────────────────────────────

function OverlayCard({ post }: { post: Post }) {
  return (
    <div className="rounded-md px-2 py-1.5 text-xs bg-white shadow-lg border border-gray-200 w-40 rotate-2">
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-md"
        style={{ backgroundColor: PILIER_COLORS[post.pilier] }}
      />
      <div className="pl-1.5 font-medium text-gray-800 line-clamp-2 leading-tight">
        {post.titre}
      </div>
    </div>
  );
}

// ─── Droppable Day Cell ─────────────────────────────────────────────────────

function DroppableDay({
  dateStr,
  dayNum,
  isCurrentMonth,
  isToday,
  posts,
  onPostClick,
  onAddClick,
}: {
  dateStr: string;
  dayNum: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  posts: Post[];
  onPostClick: (post: Post) => void;
  onAddClick: (date: string) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: dateStr });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "group/cell min-h-[110px] border border-gray-100 rounded-lg p-1.5 transition-colors relative",
        isCurrentMonth ? "bg-white" : "bg-gray-50/60",
        isOver && "bg-dap-secondary/5 border-dap-secondary/40",
        isToday && "ring-2 ring-dap-secondary/50"
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <span
          className={cn(
            "text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full",
            isToday && "bg-dap-secondary text-white",
            !isCurrentMonth && "text-gray-400",
            isCurrentMonth && !isToday && "text-gray-700"
          )}
        >
          {dayNum}
        </span>
        {isCurrentMonth && posts.length === 0 && (
          <button
            onClick={() => onAddClick(dateStr)}
            className="opacity-0 group-hover/cell:opacity-100 transition-opacity w-5 h-5 flex items-center justify-center rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      <div className="space-y-1">
        {posts.map((post) => (
          <DraggablePostCard
            key={post.id}
            post={post}
            onClick={() => onPostClick(post)}
          />
        ))}
      </div>
      {isCurrentMonth && posts.length > 0 && (
        <button
          onClick={() => onAddClick(dateStr)}
          className="opacity-0 group-hover/cell:opacity-100 transition-opacity mt-1 w-full text-xs text-gray-400 hover:text-gray-600 flex items-center justify-center gap-0.5 py-0.5 rounded hover:bg-gray-50"
        >
          <Plus className="w-3 h-3" /> Ajouter
        </button>
      )}
    </div>
  );
}

// ─── Mobile Day Row ─────────────────────────────────────────────────────────

function MobileDayRow({
  dateStr,
  dayNum,
  dayName,
  isCurrentMonth,
  isToday,
  posts,
  onPostClick,
  onAddClick,
}: {
  dateStr: string;
  dayNum: number;
  dayName: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  posts: Post[];
  onPostClick: (post: Post) => void;
  onAddClick: (date: string) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: `mobile-${dateStr}` });

  if (!isCurrentMonth) return null;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex gap-3 py-3 border-b border-gray-100 last:border-0",
        isOver && "bg-dap-secondary/5"
      )}
    >
      <div
        className={cn(
          "shrink-0 w-12 text-center",
          isToday && "text-dap-secondary font-bold"
        )}
      >
        <div className="text-[10px] uppercase text-gray-500 font-medium">
          {dayName}
        </div>
        <div
          className={cn(
            "text-lg font-semibold",
            isToday
              ? "bg-dap-secondary text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto"
              : "text-gray-700"
          )}
        >
          {dayNum}
        </div>
      </div>
      <div className="flex-1 space-y-1.5 min-w-0">
        {posts.map((post) => (
          <div
            key={post.id}
            onClick={() => onPostClick(post)}
            className="rounded-md px-3 py-2 text-sm bg-white shadow-sm border border-gray-100 cursor-pointer hover:shadow relative"
          >
            <div
              className="absolute left-0 top-0 bottom-0 w-1 rounded-l-md"
              style={{ backgroundColor: PILIER_COLORS[post.pilier] }}
            />
            <div className="pl-1 flex items-center justify-between gap-2">
              <span className="font-medium text-gray-800 truncate">
                {post.titre}
              </span>
              <span
                className="shrink-0"
                style={{ color: STATUT_COLORS[post.statut] }}
              >
                {STATUT_ICONS[post.statut]}
              </span>
            </div>
          </div>
        ))}
        {posts.length === 0 && (
          <button
            onClick={() => onAddClick(dateStr)}
            className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 py-1"
          >
            <Plus className="w-3 h-3" /> Ajouter un post
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Calendar Helpers ───────────────────────────────────────────────────────

interface CalendarDay {
  date: Date;
  dateStr: string;
  dayNum: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

function getCalendarDays(year: number, month: number): CalendarDay[] {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const firstDay = new Date(year, month, 1);
  // getDay: 0=Sun. We want Mon=0, so shift.
  let startDow = firstDay.getDay() - 1;
  if (startDow < 0) startDow = 6; // Sunday becomes 6

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days: CalendarDay[] = [];

  // Padding days from previous month
  const prevMonthDays = new Date(year, month, 0).getDate();
  for (let i = startDow - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const date = new Date(year, month - 1, d);
    const dateStr = formatDateStr(date);
    days.push({
      date,
      dateStr,
      dayNum: d,
      isCurrentMonth: false,
      isToday: dateStr === todayStr,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const dateStr = formatDateStr(date);
    days.push({
      date,
      dateStr,
      dayNum: d,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
    });
  }

  // Padding days from next month
  const remaining = 7 - (days.length % 7);
  if (remaining < 7) {
    for (let d = 1; d <= remaining; d++) {
      const date = new Date(year, month + 1, d);
      const dateStr = formatDateStr(date);
      days.push({
        date,
        dateStr,
        dayNum: d,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
      });
    }
  }

  return days;
}

function formatDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ─── Main Page ──────────────────────────────────────────────────────────────

export default function PlannerPage() {
  const [currentMonth, setCurrentMonth] = useState(2); // March (0-indexed)
  const [currentYear, setCurrentYear] = useState(2026);
  const [posts, setPosts] = useState<Post[]>([...MOCK_POSTS]);
  const [draggingPost, setDraggingPost] = useState<Post | null>(null);

  // Modals / Drawer
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newPostDate, setNewPostDate] = useState("");
  const [showDrawer, setShowDrawer] = useState(false);

  // New post form state
  const [newTitle, setNewTitle] = useState("");
  const [newPilier, setNewPilier] = useState<Pilier>("Conseil Pratique");
  const [newSujet, setNewSujet] = useState("");

  // Loading states
  const [loadingGenerate, setLoadingGenerate] = useState(false);
  const [loadingRegenerate, setLoadingRegenerate] = useState(false);

  // Drawer state
  const [drawerFreq, setDrawerFreq] = useState(2);
  const [drawerConseil, setDrawerConseil] = useState(40);
  const [drawerVie, setDrawerVie] = useState(30);
  const [drawerDecryptage, setDrawerDecryptage] = useState(30);
  const [drawerDays, setDrawerDays] = useState<string[]>(["Lun", "Jeu"]);
  const [drawerContext, setDrawerContext] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // ── Navigation ──────────────────────────────────────────────────────────

  function prevMonth() {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  }

  // ── Calendar data ───────────────────────────────────────────────────────

  const calendarDays = useMemo(
    () => getCalendarDays(currentYear, currentMonth),
    [currentYear, currentMonth]
  );

  const postsByDate = useMemo(() => {
    const map: Record<string, Post[]> = {};
    for (const p of posts) {
      if (!map[p.date]) map[p.date] = [];
      map[p.date].push(p);
    }
    return map;
  }, [posts]);

  const brouillonCount = useMemo(() => {
    return posts.filter((p) => {
      const d = new Date(p.date);
      return (
        d.getMonth() === currentMonth &&
        d.getFullYear() === currentYear &&
        p.statut === "brouillon"
      );
    }).length;
  }, [posts, currentMonth, currentYear]);

  // ── Drag & Drop ─────────────────────────────────────────────────────────

  function handleDragStart(event: DragStartEvent) {
    const post = posts.find((p) => p.id === event.active.id);
    setDraggingPost(post || null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setDraggingPost(null);
    const { active, over } = event;
    if (!over) return;

    const postId = active.id as string;
    let newDate = over.id as string;

    // Handle mobile droppable ids
    if (newDate.startsWith("mobile-")) {
      newDate = newDate.replace("mobile-", "");
    }

    // Validate it's a date string
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) return;

    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, date: newDate } : p))
    );
    toast.success("Post déplacé");
  }

  // ── Edit Modal ──────────────────────────────────────────────────────────

  function openEditModal(post: Post) {
    setEditingPost({ ...post });
    setShowEditModal(true);
  }

  function saveEditedPost() {
    if (!editingPost) return;
    setPosts((prev) =>
      prev.map((p) => (p.id === editingPost.id ? editingPost : p))
    );
    setShowEditModal(false);
    setEditingPost(null);
    toast.success("Post sauvegardé");
  }

  function deletePost() {
    if (!editingPost) return;
    setPosts((prev) => prev.filter((p) => p.id !== editingPost.id));
    setShowEditModal(false);
    setEditingPost(null);
    toast.success("Post supprimé");
  }

  async function regeneratePost() {
    if (!editingPost) return;
    setLoadingRegenerate(true);
    try {
      const res = await fetch("/api/content/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: editingPost.id, instruction: "Régénère ce post", currentContent: editingPost.contenu }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Erreur régénération" }));
        throw new Error(err.error || "Erreur régénération");
      }
      const data = await res.json();
      const updatedPost = data.post as Post;
      setPosts((prev) =>
        prev.map((p) => (p.id === updatedPost.id ? updatedPost : p))
      );
      setEditingPost(updatedPost);
      toast.success("Post régénéré");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erreur régénération";
      toast.error(message);
    } finally {
      setLoadingRegenerate(false);
    }
  }

  // ── New Post Modal ──────────────────────────────────────────────────────

  function openNewModal(date: string) {
    setNewPostDate(date);
    setNewTitle("");
    setNewPilier("Conseil Pratique");
    setNewSujet("");
    setShowNewModal(true);
  }

  function createNewPost() {
    if (!newTitle.trim()) {
      toast.error("Le titre est requis");
      return;
    }
    const post: Post = {
      id: generateId(),
      date: newPostDate,
      pilier: newPilier,
      cible: "Particulier",
      titre: newTitle.trim(),
      contenu: newSujet || "",
      hashtags: "",
      format: "Texte simple",
      statut: "brouillon",
      url_linkedin: "",
      langue: "FR",
    };
    setPosts((prev) => [...prev, post]);
    setShowNewModal(false);
    toast.success("Post créé");
  }

  // ── Validate month ─────────────────────────────────────────────────────

  function validateMonth() {
    // TODO: Persister le changement de statut via l'API Excel (POST /api/content/validate-month)
    // pour synchroniser avec le fichier Excel source de vérité.
    setPosts((prev) =>
      prev.map((p) => {
        const d = new Date(p.date);
        if (
          d.getMonth() === currentMonth &&
          d.getFullYear() === currentYear &&
          p.statut === "brouillon"
        ) {
          return { ...p, statut: "validé" as StatutPost };
        }
        return p;
      })
    );
    toast.success("Tous les brouillons du mois ont été validés");
  }

  // ── Generate month ─────────────────────────────────────────────────────

  async function generateMonth() {
    const total = drawerConseil + drawerVie + drawerDecryptage;
    if (total !== 100) {
      toast.error(`La répartition doit totaliser 100% (actuellement ${total}%)`);
      return;
    }
    setLoadingGenerate(true);
    try {
      const res = await fetch("/api/content/generate-month", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          month: currentMonth + 1,
          year: currentYear,
          frequency: drawerFreq,
          pillarDistribution: {
            conseil: drawerConseil,
            vie: drawerVie,
            decryptage: drawerDecryptage,
          },
          publishDays: drawerDays,
          prioritySubjects: [],
          excludeSubjects: [],
          monthContext: drawerContext,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Erreur génération" }));
        throw new Error(err.error || "Erreur génération");
      }
      const data = await res.json();
      const newPosts = data.posts as Post[];
      setPosts((prev) => [...prev, ...newPosts]);
      toast.success(`${newPosts.length} posts générés pour ${MONTH_NAMES[currentMonth]} ${currentYear}`);
      setShowDrawer(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erreur génération";
      toast.error(message);
    } finally {
      setLoadingGenerate(false);
    }
  }

  function toggleDrawerDay(day: string) {
    setDrawerDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  const drawerTotal = drawerConseil + drawerVie + drawerDecryptage;

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-dap-text">Planificateur</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Organisez vos publications sur le calendrier
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Month navigator */}
            <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-200 shadow-sm px-1">
              <button
                onClick={prevMonth}
                className="p-2 hover:bg-gray-100 rounded-md transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
              <span className="text-sm font-semibold text-dap-text min-w-[130px] text-center">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </span>
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-gray-100 rounded-md transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            {brouillonCount > 0 && (
              <button onClick={validateMonth} className="btn-secondary text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span className="hidden sm:inline">Valider le mois</span>
                <span className="badge bg-amber-100 text-amber-700 ml-1">
                  {brouillonCount}
                </span>
              </button>
            )}

            <button
              onClick={() => setShowDrawer(true)}
              className="btn-primary text-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">Générer le mois</span>
            </button>
          </div>
        </div>

        {/* Desktop Calendar Grid */}
        <div className="hidden md:block card p-4">
          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {CAL_DAY_HEADERS.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wider py-2"
              >
                {day}
              </div>
            ))}
          </div>
          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day) => (
              <DroppableDay
                key={day.dateStr}
                dateStr={day.dateStr}
                dayNum={day.dayNum}
                isCurrentMonth={day.isCurrentMonth}
                isToday={day.isToday}
                posts={postsByDate[day.dateStr] || []}
                onPostClick={openEditModal}
                onAddClick={openNewModal}
              />
            ))}
          </div>
        </div>

        {/* Mobile List View */}
        <div className="md:hidden card p-4">
          {calendarDays
            .filter((d) => d.isCurrentMonth)
            .map((day) => {
              const dow = day.date.getDay();
              const dayName =
                DAY_NAMES[dow]; // DAY_NAMES[0]=Dim
              return (
                <MobileDayRow
                  key={day.dateStr}
                  dateStr={day.dateStr}
                  dayNum={day.dayNum}
                  dayName={dayName}
                  isCurrentMonth={day.isCurrentMonth}
                  isToday={day.isToday}
                  posts={postsByDate[day.dateStr] || []}
                  onPostClick={openEditModal}
                  onAddClick={openNewModal}
                />
              );
            })}
        </div>
      </div>

      {/* Drag Overlay */}
      <DragOverlay>
        {draggingPost ? <OverlayCard post={draggingPost} /> : null}
      </DragOverlay>

      {/* ── Edit Post Modal ──────────────────────────────────────────────── */}
      {showEditModal && editingPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setShowEditModal(false)}
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="sticky top-0 bg-white rounded-t-2xl border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-semibold text-dap-text">
                Modifier le post
              </h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Titre */}
              <div>
                <label className="label">Titre</label>
                <input
                  type="text"
                  className="input"
                  value={editingPost.titre}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, titre: e.target.value })
                  }
                />
              </div>

              {/* Contenu */}
              <div>
                <label className="label">Contenu</label>
                <textarea
                  className="input min-h-[160px] resize-y"
                  value={editingPost.contenu}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, contenu: e.target.value })
                  }
                />
              </div>

              {/* Row: Pilier + Cible + Statut */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="label">Pilier</label>
                  <select
                    className="input"
                    value={editingPost.pilier}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        pilier: e.target.value as Pilier,
                      })
                    }
                  >
                    {PILIERS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Cible</label>
                  <select
                    className="input"
                    value={editingPost.cible}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        cible: e.target.value as Cible,
                      })
                    }
                  >
                    {CIBLES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Statut</label>
                  <select
                    className="input"
                    value={editingPost.statut}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        statut: e.target.value as StatutPost,
                      })
                    }
                  >
                    {STATUTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row: Date + Format + Langue */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="label">Date</label>
                  <input
                    type="date"
                    className="input"
                    value={editingPost.date}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, date: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="label">Format</label>
                  <select
                    className="input"
                    value={editingPost.format}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        format: e.target.value as FormatPost,
                      })
                    }
                  >
                    {FORMATS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Langue</label>
                  <select
                    className="input"
                    value={editingPost.langue}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        langue: e.target.value as Langue,
                      })
                    }
                  >
                    {LANGUES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Hashtags */}
              <div>
                <label className="label">Hashtags</label>
                <input
                  type="text"
                  className="input"
                  value={editingPost.hashtags}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, hashtags: e.target.value })
                  }
                  placeholder="#hashtag1 #hashtag2"
                />
              </div>
            </div>

            {/* Modal footer */}
            <div className="sticky bottom-0 bg-white rounded-b-2xl border-t border-gray-100 px-6 py-4 flex items-center justify-between">
              <button
                onClick={deletePost}
                className="btn-ghost text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
                Supprimer
              </button>
              <div className="flex items-center gap-2">
                <button onClick={regeneratePost} disabled={loadingRegenerate} className="btn-secondary">
                  {loadingRegenerate ? (
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <RotateCcw className="w-4 h-4" />
                  )}
                  {loadingRegenerate ? "Régénération..." : "Régénérer"}
                </button>
                <button onClick={saveEditedPost} className="btn-primary">
                  Sauvegarder
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── New Post Modal ───────────────────────────────────────────────── */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setShowNewModal(false)}
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-dap-text">
                Nouveau post
              </h2>
              <button
                onClick={() => setShowNewModal(false)}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Date */}
              <div>
                <label className="label">Date</label>
                <input
                  type="date"
                  className="input"
                  value={newPostDate}
                  onChange={(e) => setNewPostDate(e.target.value)}
                />
              </div>

              {/* Pilier toggle */}
              <div>
                <label className="label">Pilier</label>
                <div className="flex gap-2">
                  {PILIERS.map((p) => (
                    <button
                      key={p}
                      onClick={() => setNewPilier(p)}
                      className={cn(
                        "flex-1 px-3 py-2 rounded-lg text-xs font-medium border-2 transition-all",
                        newPilier === p
                          ? "text-white border-transparent shadow-sm"
                          : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                      )}
                      style={
                        newPilier === p
                          ? { backgroundColor: PILIER_COLORS[p], borderColor: PILIER_COLORS[p] }
                          : undefined
                      }
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Titre */}
              <div>
                <label className="label">Titre</label>
                <input
                  type="text"
                  className="input"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Titre du post..."
                />
              </div>

              {/* Sujet */}
              <div>
                <label className="label">
                  Sujet / idée{" "}
                  <span className="text-gray-400 font-normal">(optionnel)</span>
                </label>
                <input
                  type="text"
                  className="input"
                  value={newSujet}
                  onChange={(e) => setNewSujet(e.target.value)}
                  placeholder="Rechercher dans la banque de sujets..."
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button
                onClick={() => setShowNewModal(false)}
                className="btn-secondary"
              >
                Annuler
              </button>
              <button onClick={createNewPost} className="btn-primary">
                Créer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Generate Month Drawer ────────────────────────────────────────── */}
      {/* Overlay */}
      {showDrawer && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
          onClick={() => setShowDrawer(false)}
        />
      )}
      {/* Drawer panel */}
      <div
        className={cn(
          "fixed top-0 right-0 z-50 h-full bg-white shadow-2xl transition-transform duration-300 ease-in-out flex flex-col",
          "w-full sm:w-[420px]",
          showDrawer ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Drawer header */}
        <div className="shrink-0 px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-dap-text">
              Générer le mois
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Planifiez automatiquement vos publications
            </p>
          </div>
          <button
            onClick={() => setShowDrawer(false)}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Drawer body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Mois cible */}
          <div>
            <label className="label">Mois cible</label>
            <div className="input bg-gray-50 text-gray-600 cursor-default">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </div>
          </div>

          {/* Fréquence */}
          <div>
            <label className="label">
              Fréquence :{" "}
              <span className="text-dap-secondary font-semibold">
                {drawerFreq} post{drawerFreq > 1 ? "s" : ""}/semaine
              </span>
            </label>
            <input
              type="range"
              min={1}
              max={3}
              value={drawerFreq}
              onChange={(e) => setDrawerFreq(Number(e.target.value))}
              className="w-full accent-dap-secondary"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>1</span>
              <span>2</span>
              <span>3</span>
            </div>
          </div>

          {/* Répartition piliers */}
          <div>
            <label className="label">Répartition des piliers</label>
            <div className="space-y-3 mt-2">
              {/* Conseil */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: PILIER_COLORS["Conseil Pratique"] }}
                    />
                    <span className="font-medium text-gray-700">Conseil Pratique</span>
                  </div>
                  <span className="font-semibold text-gray-600">{drawerConseil}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={drawerConseil}
                  onChange={(e) => setDrawerConseil(Number(e.target.value))}
                  className="w-full accent-dap-conseil"
                />
              </div>
              {/* Vie de DAP */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: PILIER_COLORS["Vie de DAP"] }}
                    />
                    <span className="font-medium text-gray-700">Vie de DAP</span>
                  </div>
                  <span className="font-semibold text-gray-600">{drawerVie}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={drawerVie}
                  onChange={(e) => setDrawerVie(Number(e.target.value))}
                  className="w-full accent-dap-vie"
                />
              </div>
              {/* Décryptage */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: PILIER_COLORS["Décryptage"] }}
                    />
                    <span className="font-medium text-gray-700">Décryptage</span>
                  </div>
                  <span className="font-semibold text-gray-600">{drawerDecryptage}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={drawerDecryptage}
                  onChange={(e) => setDrawerDecryptage(Number(e.target.value))}
                  className="w-full accent-dap-decryptage"
                />
              </div>
            </div>
            {/* Total indicator */}
            <div
              className={cn(
                "mt-3 text-xs font-medium px-3 py-2 rounded-lg text-center",
                drawerTotal === 100
                  ? "bg-green-50 text-green-700"
                  : "bg-amber-50 text-amber-700"
              )}
            >
              Total : {drawerTotal}%
              {drawerTotal !== 100 && " — doit totaliser 100%"}
            </div>
          </div>

          {/* Jours de publication */}
          <div>
            <label className="label">Jours de publication</label>
            <div className="flex gap-2 mt-1">
              {WEEKDAYS.map((day) => (
                <button
                  key={day}
                  onClick={() => toggleDrawerDay(day)}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-xs font-medium border-2 transition-all",
                    drawerDays.includes(day)
                      ? "bg-dap-primary text-white border-dap-primary"
                      : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
                  )}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Contexte */}
          <div>
            <label className="label">Contexte du mois</label>
            <textarea
              className="input min-h-[100px] resize-y"
              value={drawerContext}
              onChange={(e) => setDrawerContext(e.target.value)}
              placeholder="Ex: Salon des Entrepreneurs le 2 avril, lancement nouvelle offre cyber..."
            />
          </div>
        </div>

        {/* Drawer footer */}
        <div className="shrink-0 px-6 py-4 border-t border-gray-100">
          <button
            onClick={generateMonth}
            disabled={loadingGenerate}
            className="btn-primary w-full justify-center"
          >
            {loadingGenerate ? (
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {loadingGenerate ? "Génération en cours..." : "Générer le lot"}
          </button>
        </div>
      </div>
    </DndContext>
  );
}
