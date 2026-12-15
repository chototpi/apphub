import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          background: "radial-gradient(circle at 50% 45%, #8b16e8 0%, #51008f 48%, #210047 100%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 10,
            width: 116,
            height: 116,
            borderRadius: 100,
            border: "8px solid #ffbd18",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffd94a",
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 1,
            textShadow: "0 0 12px #ffcf38",
          }}
        >
          PI
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 19,
            display: "flex",
            gap: 8,
            alignItems: "center",
          }}
        >
          {["#087bff", "#a600e8", "#00aebd", "#ed168c"].map((color) => (
            <div
              key={color}
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                background: color,
                border: "2px solid white",
              }}
            />
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
