type Props = {
  variant?: "full" | "subtle";
};

export function AuroraBackground({ variant = "full" }: Props) {
  if (variant === "subtle") {
    return (
      <div className="aurora-mesh" aria-hidden="true">
        <div
          className="blob blob-blue"
          style={{ animation: "none", opacity: "calc(var(--mesh-opacity) * 0.6)" }}
        />
        <div
          className="blob blob-magenta"
          style={{ animation: "none", opacity: "calc(var(--mesh-opacity) * 0.6)" }}
        />
      </div>
    );
  }

  return (
    <div className="aurora-mesh" aria-hidden="true">
      <div className="blob blob-blue" />
      <div className="blob blob-magenta" />
      <div className="blob blob-cyan" />
    </div>
  );
}
