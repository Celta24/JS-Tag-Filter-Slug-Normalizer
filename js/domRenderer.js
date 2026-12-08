/**
 * Renders clickable tag chip buttons inside tagContainer.
 * Uses classList.toggle() so active filter chips get ".tag-chip--active".
 */
export function renderTags({ tagContainer, tags, selectedTags }) {
  tagContainer.innerHTML = "";

  for (const tag of tags) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tag-chip";
    button.dataset.tag = tag;
    button.textContent = tag;

    const isSelected = selectedTags.has(tag);
    button.classList.toggle("tag-chip--active", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));

    tagContainer.appendChild(button);
  }
}

/**
 * Shows items that match filteredItems and hides non-matching items
 * by toggling the ".is-hidden" CSS class.
 */
export function renderItems({ itemElements, filteredItems, emptyMsgEl }) {
  const matchingIds = new Set(filteredItems.map((item) => item.id));

  for (const li of itemElements) {
    const isVisible = matchingIds.has(li.dataset.id);
    li.classList.toggle("is-hidden", !isVisible);
  }

  const hasMatches = filteredItems.length > 0;
  emptyMsgEl.classList.toggle("is-hidden", hasMatches);
}

/**
 * Updates the status paragraph and toggles ".status-msg--error"
 * when the message represents a validation error.
 */
export function renderStatus({ statusEl, message, isError = false }) {
  statusEl.textContent = message;
  statusEl.classList.toggle("status-msg--error", isError);
}