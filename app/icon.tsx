import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at top left, rgba(45,212,191,0.35), transparent 35%), linear-gradient(135deg, #0f172a, #115e59)",
          color: "white",
          fontSize: 64,
          fontWeight: 700,
        }}
      >
        AWS
      </div>
    ),
    size,
  );
}
