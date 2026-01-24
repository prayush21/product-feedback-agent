interface ThemeTagProps {
  name: string;
  color?: string | null;
}

export function ThemeTag({ name, color }: ThemeTagProps) {
  // Format the name (convert kebab-case to Title Case)
  const displayName = name
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const style = color
    ? {
        backgroundColor: `${color}20`,
        color: color,
      }
    : undefined;

  return (
    <span className="theme-tag" style={style}>
      {displayName}
    </span>
  );
}

interface ThemeBarsProps {
  themes: Array<{
    name?: string;
    id?: string;
    count?: number;
    feedback_count?: number;
    color?: string;
  }>;
}

export function ThemeBars({ themes }: ThemeBarsProps) {
  if (!themes || themes.length === 0) {
    return (
      <div className="empty-state">
        <p>No theme data available</p>
      </div>
    );
  }

  const maxCount = Math.max(
    ...themes.map((t) => t.count || t.feedback_count || 0),
  );

  return (
    <div>
      {themes.map((theme, index) => {
        const count = theme.count || theme.feedback_count || 0;
        const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
        const color = theme.color || "#6366f1";
        const displayName = (theme.name || theme.id || "")
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c: string) => c.toUpperCase());

        return (
          <div className="theme-bar" key={theme.id || theme.name || index}>
            <div className="theme-bar-name">
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: color,
                  display: "inline-block",
                }}
              />
              {displayName}
            </div>
            <div className="theme-bar-track">
              <div
                className="theme-bar-fill"
                style={{ width: `${percentage}%`, background: color }}
              />
            </div>
            <div className="theme-bar-count">{count}</div>
          </div>
        );
      })}
    </div>
  );
}
