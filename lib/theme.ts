import type { CSSProperties } from "react";

export const C = {
  ink: "#161F38",
  ink2: "#3C466A",
  paper: "#F1F3F4",
  card: "#FFFFFF",
  line: "#D8DCE4",
  indigo: "#2C4A8C",
  indigoSoft: "#E4EAF6",
  ochre: "#B67C1E",
  ochreSoft: "#F6EDDB",
  green: "#2C6E52",
  greenSoft: "#E2F0E9",
  red: "#9C3D2E",
};

export const inputStyle: CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  border: `1.5px solid ${C.line}`,
  borderRadius: 10,
  fontSize: 15,
  fontFamily: "'IBM Plex Sans', sans-serif",
  color: C.ink,
  background: "#fff",
  boxSizing: "border-box",
  outline: "none",
};

export const sectionLabel: CSSProperties = {
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color: C.ink2,
  margin: "0 0 12px",
};
