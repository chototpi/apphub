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
          borderRadius: 36,
          background: "linear-gradient(135deg, #35006f 0%, #6500b9 55%, #190044 100%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 10,
            width: 130,
            height: 130,
            borderRadius: 65,
            border: "7px solid #ffc928",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffe77b",
            fontSize: 92,
            fontWeight: 800,
            textShadow: "0 3px 14px rgba(255,201,40,.55)",
          }}
        >
          π
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 17,
            display: "flex",
            gap: 9,
          }}
        >
          {["#087bff", "#a600e8", "#00aebd", "#ed168c"].map((color) => (
            <div
              key={color}
              style={{
                width: 20,
                height: 20,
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
