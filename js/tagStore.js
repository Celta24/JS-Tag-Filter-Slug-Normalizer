/**
 * Converts raw user text into a clean slug tag (e.g., "  Web Dev!! " -> "web-dev").
 * Returns an empty string if nothing valid remains.
 */
export function normalizeTag(rawInput) {
  if (typeof rawInput !== "string") {
    return "";
  }

  return rawInput
    .trim()                        // Remove leading/trailing whitespace
    .toLowerCase()                 // Normalize casing ("DOM" -> "dom")
    .replace(/[^a-z0-9]+/g, "-")   // Collapse non-alphanumeric runs into "-"
    .replace(/^-+|-+$/g, "");      // Strip leading or trailing "-"
}

export class TagFilterStore {
  constructor(items = []) {
    // Store items as { id, title, tags: string[] }
    this.items = items;

    // Collect unique normalized tags from existing items
    const uniqueTags = new Set();
    for (const item of items) {
      const itemTags = Array.isArray(item.tags) ? item.tags : [];
      for (const rawTag of itemTags) {
        const clean = normalizeTag(rawTag);
        if (clean.length >= 2) {
          uniqueTags.add(clean);
        }
      }
    }

    this.tags = [...uniqueTags];
    // Set prevents duplicate active tags and supports fast .has() / .add() / .delete()
    this.selectedTags = new Set();
  }

  addTag(rawTag) {
    const normalized = normalizeTag(rawTag);

    if (normalized.length < 2) {
      return {
        ok: false,
        message: "Enter at least 2 letters or numbers.",
      };
    }

    const existed = this.tags.includes(normalized);
    if (!existed) {
      this.tags.push(normalized);
    }

    // Select the tag so the user immediately sees it active in the filter
    this.selectedTags.add(normalized);

    return {
      ok: true,
      tag: normalized,
      message: existed
        ? `Tag "${normalized}" already exists—selected as a filter.`
        : `Added and selected tag "${normalized}".`,
    };
  }

  toggleTag(rawTag) {
    const normalized = normalizeTag(rawTag);
    if (!normalized || !this.tags.includes(normalized)) {
      return;
    }

    if (this.selectedTags.has(normalized)) {
      this.selectedTags.delete(normalized);
    } else {
      this.selectedTags.add(normalized);
    }
  }

  clearFilters() {
    this.selectedTags.clear();
  }

  getFilteredItems() {
    if (this.selectedTags.size === 0) {
      return this.items;
    }

    const activeFilters = [...this.selectedTags];

    // Item must contain EVERY currently selected tag
    return this.items.filter((item) =>
      activeFilters.every((selected) => item.tags.includes(selected))
    );
  }
}