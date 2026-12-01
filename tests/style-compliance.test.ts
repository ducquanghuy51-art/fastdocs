import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  EULER_BUTTERFLY_EDGES,
  EULER_BUTTERFLY_VERTICES,
  evaluateEulerTrail,
  getVertexDegrees,
  hasEulerianCircuit,
} from "@/lib/math/euler-graph";

const root = process.cwd();

describe("M2 Editorial Spark Style & Route-Group Compliance (Layer B)", () => {
  it("isolates (checkout) layout from StoreHeader and StoreFooter", () => {
    const checkoutLayout = fs.readFileSync(
      path.join(root, "src", "app", "(checkout)", "layout.tsx"),
      "utf8"
    );
    expect(checkoutLayout).not.toMatch(/<StoreHeader\b/);
    expect(checkoutLayout).not.toMatch(/<StoreFooter\b/);
    expect(checkoutLayout).not.toContain("@/components/store/StoreHeader");
    expect(checkoutLayout).not.toContain("@/components/store/StoreFooter");

    const adminLayout = fs.readFileSync(
      path.join(root, "src", "app", "admin", "layout.tsx"),
      "utf8"
    );
    expect(adminLayout).not.toMatch(/<StoreHeader\b/);
    expect(adminLayout).not.toMatch(/<StoreFooter\b/);
    expect(adminLayout).not.toContain("@/components/store/StoreHeader");
    expect(adminLayout).not.toContain("@/components/store/StoreFooter");

    const readerLayout = fs.readFileSync(
      path.join(root, "src", "app", "(reader)", "layout.tsx"),
      "utf8"
    );
    expect(readerLayout).not.toMatch(/<StoreHeader\b/);
    expect(readerLayout).not.toMatch(/<StoreFooter\b/);
    expect(readerLayout).toContain("data-book-theme");

    const storeLayout = fs.readFileSync(
      path.join(root, "src", "app", "(store)", "layout.tsx"),
      "utf8"
    );
    expect(storeLayout).toContain("StoreHeader");
    expect(storeLayout).toContain("StoreFooter");
  });

  it("separates --store-* tokens from --book-* reader tokens in globals.css", () => {
    const css = fs.readFileSync(
      path.join(root, "src", "app", "globals.css"),
      "utf8"
    );
    expect(css).toContain('[data-store-theme="dark"]');
    expect(css).toContain('[data-book-theme="giay"]');
    expect(css).toContain('[data-book-theme="sepia"]');
    expect(css).toContain('[data-book-theme="dem"]');
  });

  it("enforces 17:24 cover aspect ratio and 3-tier <details> TOC with Free/Locked badges", () => {
    const bookCoverSrc = fs.readFileSync(
      path.join(root, "src", "components", "store", "BookCover.tsx"),
      "utf8"
    );
    expect(bookCoverSrc).toContain("aspect-[17/24]");

    const tocSrc = fs.readFileSync(
      path.join(root, "src", "components", "store", "TocTree.tsx"),
      "utf8"
    );
    expect(tocSrc).toContain("<details");
    expect(tocSrc).toContain("Đọc thử");
    expect(tocSrc).toContain("Khóa");

    const bookDetailSrc = fs.readFileSync(
      path.join(root, "src", "app", "(store)", "books", "[slug]", "page.tsx"),
      "utf8"
    );
    expect(bookDetailSrc).toContain("StickyBuyBar");
  });

  it("validates 5-vertex, 6-edge Eulerian butterfly graph has even degrees and valid circuit", () => {
    expect(EULER_BUTTERFLY_VERTICES).toHaveLength(5);
    expect(EULER_BUTTERFLY_EDGES).toHaveLength(6);

    const degrees = getVertexDegrees(
      EULER_BUTTERFLY_VERTICES,
      EULER_BUTTERFLY_EDGES
    );
    expect(degrees).toEqual({
      A: 2,
      B: 2,
      C: 4,
      D: 2,
      E: 2,
    });
    expect(
      hasEulerianCircuit(EULER_BUTTERFLY_VERTICES, EULER_BUTTERFLY_EDGES)
    ).toBe(true);

    const validCircuit = evaluateEulerTrail(["AB", "BC", "CD", "DE", "EC", "CA"]);
    expect(validCircuit.isConnectedWalk).toBe(true);
    expect(validCircuit.isCompleteCircuit).toBe(true);
    expect(validCircuit.traversedCount).toBe(6);

    const brokenWalk = evaluateEulerTrail(["AB", "DE"]);
    expect(brokenWalk.isConnectedWalk).toBe(false);
    expect(brokenWalk.isCompleteCircuit).toBe(false);
  });
});
