import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AWS SAA-C03 Repeat Coach",
    short_name: "SAA Coach",
    description: "한 달 안에 합격 확률을 높이는 AWS SAA-C03 반복 학습 PWA",
    start_url: "/",
    display: "standalone",
    background_color: "#f5efe5",
    theme_color: "#0f172a",
    lang: "ko",
    orientation: "portrait",
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
