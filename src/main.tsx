import { Component, StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

class ErrorBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(err: Error) {
    return { error: err?.message || "Something went wrong" };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ display: "grid", placeItems: "center", height: "100%", padding: 24, textAlign: "center", color: "#0d3481" }}>
          <div style={{ background: "#fff", padding: 24, borderRadius: 20, maxWidth: 420 }}>
            <h1 style={{ fontSize: 24, marginBottom: 8 }}>Skyhop couldn't start</h1>
            <p style={{ fontFamily: "sans-serif", fontSize: 14, marginBottom: 16 }}>{this.state.error}</p>
            <button type="button" onClick={() => location.reload()} style={{ padding: "10px 20px", borderRadius: 999, background: "#ffb509", border: "2px solid #0d3481", fontWeight: 700 }}>
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
