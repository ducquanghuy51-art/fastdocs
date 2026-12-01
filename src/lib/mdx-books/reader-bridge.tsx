"use client";

import { MockLessonRenderer } from "@/components/reader/MockLessonRenderer";
import type { BookManifest, LessonDocument } from "@/lib/mdx-books/contracts";

export interface ReaderBridgeProps {
  manifest: BookManifest;
  lesson: LessonDocument;
  theme: "giay" | "sepia" | "dem";
  fontSizePx: number;
  initialBlockId?: string;
  onProgressChange: (payload: {
    lessonSlug: string;
    blockId: string;
    percent: number;
  }) => void;
}

/**
 * Option A Bridge separating FastDocs security/shell from lesson rendering
 * Cầu nối ReaderBridge tách biệt phần bảo vệ & thanh công cụ khỏi ruột bài học mdx-book
 */
export function ReaderBridge({
  lesson,
  fontSizePx,
  onProgressChange,
}: ReaderBridgeProps) {
  return (
    <MockLessonRenderer
      lesson={lesson}
      fontSizePx={fontSizePx}
      onProgressChange={onProgressChange}
    />
  );
}
