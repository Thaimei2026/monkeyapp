import { useCallback, useEffect, useState } from "react";

export function EmptyState({ title, text }) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}

export function ErrorBanner({ message }) {
  return <div className="banner error" role="alert">{message}</div>;
}

export function useExclusiveFeedback() {
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  useEffect(() => {
    if (!feedback.message) return undefined;
    const timeout = window.setTimeout(() => setFeedback({ type: "", message: "" }), 10000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);
  const setError = useCallback((message) => setFeedback((current) => {
    if (message) return { type: "error", message };
    return current.type === "error" ? { type: "", message: "" } : current;
  }), []);
  const setNotice = useCallback((message) => setFeedback((current) => {
    if (message) return { type: "success", message };
    return current.type === "success" ? { type: "", message: "" } : current;
  }), []);
  return [feedback.type === "error" ? feedback.message : "", setError,
    feedback.type === "success" ? feedback.message : "", setNotice];
}

export function LoadingBlock({ label = "Loading" }) {
  return <div className="loading">{label}</div>;
}
