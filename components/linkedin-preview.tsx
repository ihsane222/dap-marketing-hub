interface LinkedInPreviewProps {
  name?: string;
  content: string;
  hashtags: string;
}

export default function LinkedInPreview({
  name = "Degauquier & Partners",
  content,
  hashtags,
}: LinkedInPreviewProps) {
  const fullText = hashtags ? `${content}\n\n${hashtags}` : content;
  const charCount = fullText.length;

  return (
    <div className="rounded-lg border border-gray-200 bg-white">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-dap-primary text-white text-xs font-bold">
          DAP
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">{name}</p>
          <p className="text-xs text-gray-500">
            Groupe de courtage &middot; 130 collaborateurs
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <p className="whitespace-pre-line text-sm text-gray-800 leading-relaxed">
          {content}
        </p>
        {hashtags && (
          <p className="mt-2 text-sm text-dap-secondary">{hashtags}</p>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-gray-100 px-4 py-2">
        <span className="text-xs text-gray-400">
          {charCount} caractère{charCount !== 1 ? "s" : ""}
        </span>
        <span className="text-xs text-gray-400">
          {charCount > 3000 ? "Limite LinkedIn : 3 000 car." : ""}
        </span>
      </div>
    </div>
  );
}
