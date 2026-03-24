"use client";

import type { Post } from "@/lib/content/types";
import { PILIER_COLORS, STATUT_COLORS } from "@/lib/content/types";
import { formatDate } from "@/lib/utils";
import Badge from "@/components/badge";

interface PostCardProps {
  post: Post;
  onClick?: () => void;
}

export default function PostCard({ post, onClick }: PostCardProps) {
  const pilierColor = PILIER_COLORS[post.pilier];
  const isClickable = !!onClick;

  return (
    <div
      className="card-hover flex overflow-hidden"
      style={{ borderLeft: `4px solid ${pilierColor}` }}
      onClick={onClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => { if (e.key === "Enter") onClick?.(); } : undefined}
    >
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge label={post.pilier} color={pilierColor} />
          <Badge label={post.statut} color={STATUT_COLORS[post.statut]} />
        </div>
        <h3 className="text-sm font-semibold text-dap-text line-clamp-2">
          {post.titre}
        </h3>
        <p className="text-xs text-gray-500">{formatDate(post.date)}</p>
      </div>
    </div>
  );
}
