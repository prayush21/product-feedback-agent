interface UrgencyBadgeProps {
  urgency: "critical" | "high" | "medium" | "low";
}

const icons: Record<string, string> = {
  critical: "🚨",
  high: "⚠️",
  medium: "📌",
  low: "📝",
};

export function UrgencyBadge({ urgency }: UrgencyBadgeProps) {
  const icon = icons[urgency] || "📝";

  return (
    <span className={`urgency-badge ${urgency}`}>
      {icon} {urgency}
    </span>
  );
}

export function getUrgencyIcon(urgency: string): string {
  return icons[urgency] || "📝";
}
