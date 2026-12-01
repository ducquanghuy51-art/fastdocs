import katex from "katex";

/**
 * Render LaTeX formula string to HTML using KaTeX
 * Chuyển đổi công thức LaTeX sang HTML bằng KaTeX
 */
export function renderLatexHtml(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return latex;
  }
}

/**
 * Escape HTML and render inline KaTeX math segments cleanly
 * Thoát HTML và chuyển mọi biểu thức toán học trong văn bản sang KaTeX
 */
export function renderInlineLatexText(text: string): string {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return escaped.replace(/\$([^$\n]+)\$/g, (_match, expr: string) => {
    return renderLatexHtml(expr, false);
  });
}
