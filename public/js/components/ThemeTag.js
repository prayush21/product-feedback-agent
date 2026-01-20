// ThemeTag Component - Maps to components/ThemeTag.tsx in React

/**
 * Creates a theme tag HTML element
 * @param {string} name - Theme name
 * @param {string} color - Optional hex color
 * @returns {HTMLElement}
 */
export function createThemeTag(name, color = null) {
  const tag = document.createElement("span");
  tag.className = "theme-tag";

  if (color) {
    tag.style.backgroundColor = `${color}20`;
    tag.style.color = color;
  }

  // Format the name (convert kebab-case to Title Case)
  const displayName = name
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  tag.textContent = displayName;
  return tag;
}

/**
 * Renders a list of theme bars
 */
export function renderThemeBars(container, themes) {
  if (!themes || themes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No theme data available</p>
      </div>
    `;
    return;
  }

  const maxCount = Math.max(
    ...themes.map((t) => t.count || t.feedback_count || 0),
  );

  container.innerHTML = themes
    .map((theme) => {
      const count = theme.count || theme.feedback_count || 0;
      const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
      const color = theme.color || "#6366f1";
      const displayName = (theme.name || theme.id)
        .replace(/-/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

      return `
      <div class="theme-bar">
        <span class="theme-bar-name">
          <span style="width: 12px; height: 12px; background: ${color}; border-radius: 3px;"></span>
          ${displayName}
        </span>
        <div class="theme-bar-track">
          <div class="theme-bar-fill" style="width: ${percentage}%; background: ${color};"></div>
        </div>
        <span class="theme-bar-count">${count}</span>
      </div>
    `;
    })
    .join("");
}

/**
 * Renders themes as a compact tag cloud
 */
export function renderThemeCloud(container, themes) {
  if (!themes || themes.length === 0) {
    container.innerHTML = '<p class="text-muted">No themes available</p>';
    return;
  }

  container.innerHTML = "";
  themes.forEach((theme) => {
    const tag = createThemeTag(theme.name || theme.id, theme.color);
    container.appendChild(tag);
    container.appendChild(document.createTextNode(" "));
  });
}
