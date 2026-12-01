"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { LessonBlock, LessonDocument } from "@/lib/mdx-books/contracts";
import {
  renderInlineLatexText,
  renderLatexHtml,
} from "@/lib/mdx-books/katex-render";

interface MockLessonRendererProps {
  lesson: LessonDocument;
  fontSizePx: number;
  onProgressChange: (payload: {
    lessonSlug: string;
    blockId: string;
    percent: number;
  }) => void;
}

function LessonBlockView({
  block,
  index,
  bookSlug,
}: {
  block: LessonBlock;
  index: number;
  bookSlug: string;
}) {
  const [hintOpen, setHintOpen] = useState(false);

  if (block.type === "theorem") {
    return (
      <section
        data-block-id={`b-${index}`}
        data-block="theorem"
        className="rounded-md border-l-4 p-4 sm:p-5"
        style={{
          backgroundColor: "color-mix(in srgb, var(--book-line) 28%, var(--book-bg))",
          borderColor: "var(--book-accent)",
        }}
      >
        {block.title && (
          <h2 className="font-serif-display text-lg font-bold" style={{ color: "var(--book-accent)" }}>
            {block.title}
          </h2>
        )}
        {block.body && (
          <p
            className="mt-2 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: renderInlineLatexText(block.body) }}
          />
        )}
        {block.latex && (
          <div
            className="mt-3 overflow-x-auto py-1"
            dangerouslySetInnerHTML={{ __html: renderLatexHtml(block.latex, true) }}
          />
        )}
      </section>
    );
  }

  if (block.type === "example") {
    return (
      <section
        data-block-id={`b-${index}`}
        data-block="example"
        className="rounded-md border p-4 sm:p-5"
        style={{ borderColor: "var(--book-line)" }}
      >
        {block.title && (
          <h2 className="font-serif-display text-lg font-bold">{block.title}</h2>
        )}
        {block.body && (
          <p
            className="mt-2 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: renderInlineLatexText(block.body) }}
          />
        )}
        {block.latex && (
          <div
            className="mt-3 overflow-x-auto py-1"
            dangerouslySetInnerHTML={{ __html: renderLatexHtml(block.latex, true) }}
          />
        )}
      </section>
    );
  }

  if (block.type === "hint") {
    return (
      <section
        data-block-id={`b-${index}`}
        data-block="hint"
        className="rounded-md border p-4"
        style={{ borderColor: "var(--book-line)" }}
      >
        <button
          type="button"
          onClick={() => setHintOpen((v) => !v)}
          className="min-h-[44px] text-left text-sm font-semibold underline"
          style={{ color: "var(--book-accent)" }}
        >
          {hintOpen
            ? `Ẩn ${block.title ?? `Gợi ý tầng ${block.tier ?? 1}`}`
            : `Mở ${block.title ?? `Gợi ý tầng ${block.tier ?? 1}`}`}
        </button>
        {hintOpen && block.body && (
          <p
            className="mt-2 text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: renderInlineLatexText(block.body) }}
          />
        )}
      </section>
    );
  }

  if (block.type === "interactive" && block.interactiveId) {
    return (
      <section
        data-block-id={`b-${index}`}
        data-block="interactive_embed"
        className="rounded-md border p-3 sm:p-4"
        style={{ borderColor: "var(--book-line)" }}
      >
        {block.title && (
          <p className="mb-3 text-sm font-semibold" style={{ color: "var(--book-accent)" }}>
            {block.title}
          </p>
        )}
        <iframe
          title={block.title ?? block.interactiveId}
          src={`/api/interactive/${bookSlug}/${block.interactiveId}`}
          sandbox="allow-scripts"
          className="h-[380px] w-full rounded border"
          style={{ borderColor: "var(--book-line)", backgroundColor: "#FFFFFF" }}
        />
      </section>
    );
  }

  return (
    <div data-block-id={`b-${index}`} data-block="paragraph" className="space-y-2">
      {block.title && <h2 className="font-serif-display text-xl font-bold">{block.title}</h2>}
      {block.body && (
        <p
          className="leading-[1.75]"
          dangerouslySetInnerHTML={{ __html: renderInlineLatexText(block.body) }}
        />
      )}
      {block.latex && (
        <div
          className="overflow-x-auto py-1"
          dangerouslySetInnerHTML={{ __html: renderLatexHtml(block.latex, true) }}
        />
      )}
    </div>
  );
}

/**
 * MockLessonRenderer (v1) with KaTeX math rendering, sandboxed iframes & IntersectionObserver progress
 * Bộ dựng bài học v1 tích hợp KaTeX (chống tràn ngang mobile), iframe sandbox và theo dõi tiến độ
 */
export function MockLessonRenderer({
  lesson,
  fontSizePx,
  onProgressChange,
}: MockLessonRendererProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scratchNote, setScratchNote] = useState("");
  const totalBlocks = useMemo(() => Math.max(1, lesson.blocks.length), [lesson.blocks.length]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const elements = Array.from(root.querySelectorAll<HTMLElement>("[data-block-id]"));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const blockId = entry.target.getAttribute("data-block-id") ?? "b-0";
          const idx = Number.parseInt(blockId.replace("b-", ""), 10);
          const percent = Math.min(
            100,
            Math.max(10, Math.round(((idx + 1) / totalBlocks) * 100))
          );
          onProgressChange({
            lessonSlug: lesson.lessonSlug,
            blockId,
            percent,
          });
        }
      },
      { threshold: 0.4 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [lesson.lessonSlug, totalBlocks, onProgressChange]);

  return (
    <article
      ref={containerRef}
      className="font-serif-display space-y-6"
      style={{ fontSize: `${fontSizePx}px` }}
    >
      <header className="border-b pb-4" style={{ borderColor: "var(--book-line)" }}>
        <p className="font-sans text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--book-accent)" }}>
          {lesson.chapterTitle}
        </p>
        <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-4xl">
          {lesson.title}
        </h1>
      </header>

      <div className="space-y-5">
        {lesson.blocks.map((block, idx) => (
          <LessonBlockView
            key={`${lesson.lessonSlug}-${idx}`}
            block={block}
            index={idx}
            bookSlug={lesson.bookSlug}
          />
        ))}
      </div>

      {/* Interactive study scratchpad (always remains selectable/editable even on paid lessons) */}
      <section
        className="mt-8 rounded-md border p-4 font-sans"
        style={{ borderColor: "var(--book-line)" }}
      >
        <label htmlFor="lesson-scratchpad" className="block text-xs font-semibold">
          Ghi chú &amp; Nháp bài tập của bạn
        </label>
        <textarea
          id="lesson-scratchpad"
          rows={3}
          value={scratchNote}
          onChange={(e) => setScratchNote(e.target.value)}
          placeholder="Ghi lại ý tưởng chứng minh hoặc công thức cần nhớ..."
          className="mt-2 w-full rounded border px-3 py-2 text-sm outline-none"
          style={{
            backgroundColor: "var(--book-bg)",
            borderColor: "var(--book-line)",
            color: "var(--book-text)",
          }}
        />
      </section>
    </article>
  );
}
