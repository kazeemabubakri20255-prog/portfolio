// Re-mounts on every navigation, so each page gets one quiet entrance (disabled for reduced motion).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="route">{children}</div>;
}
