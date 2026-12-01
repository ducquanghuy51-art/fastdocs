import type { MetadataRoute } from "next";

/**
 * Minimal Web App Manifest for FastDocs ("Add to Home Screen")
 * Tệp manifest tối giản cho FastDocs (hỗ trợ Thêm vào màn hình chính trên điện thoại)
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FastDocs — Thư viện Chuyên khảo Toán Olympic & STEM",
    short_name: "FastDocs",
    description:
      "Nền tảng sách điện tử tương tác chuẩn Editorial Spark dành cho học sinh chuyên Toán, Olympic và STEM.",
    start_url: "/library",
    display: "standalone",
    background_color: "#F7F5EF",
    theme_color: "#9F2B20",
    lang: "vi",
  };
}
