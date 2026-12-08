import { TagFilterStore, normalizeTag } from "./tagStore.js";
import { renderTags, renderItems, renderStatus } from "./domRenderer.js";

const form = document.querySelector("#tag-form");
const input = document.querySelector("#tag-input");
const clearBtn = document.querySelector("#clear-btn");
const statusEl = document.querySelector("#status-msg");
const tagContainer = document.querySelector("#tag-list");
const itemElements = [...document.querySelectorAll("#item-list li")];
const emptyMsgEl = document.querySelector("#empty-msg");

// Build initial item records from the HTML <li> elements and their data-tags attributes
const initialItems = itemElements.map((li, index) => {
  const id = String(index + 1);
  li.dataset.id = id;

  const rawTags = (li.dataset.tags || "").split(",");
  const tags = rawTags
    .map((tag) => normalizeTag(tag))
    .filter((tag) => tag.length >= 2);

  return {
    id,
    title: li.textContent.trim(),
    tags,
  };
});

const store = new TagFilterStore(initialItems);

function syncUI(message = "", isError = false) {
  renderTags({
    tagContainer,
    tags: store.tags,
    selectedTags: store.selectedTags,
  });

  renderItems({
    itemElements,
    filteredItems: store.getFilteredItems(),
    emptyMsgEl,
  });

  renderStatus({
    statusEl,
    message,
    isError,
  });
}

// 1. Handle form submission without reloading the page
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const result = store.addTag(input.value);
  if (!result.ok) {
    syncUI(result.message, true);
    input.focus();
    return;
  }

  input.value = "";
  syncUI(result.message, false);
});

// 2. Event delegation on #tag-list handles clicks for all current and future tag chips
tagContainer.addEventListener("click", (event) => {
  const chip = event.target.closest("[data-tag]");
  if (!chip) {
    return;
  }

  store.toggleTag(chip.dataset.tag);
  syncUI("");
});

// 3. Clear all active tag filters
clearBtn.addEventListener("click", () => {
  store.clearFilters();
  syncUI("Cleared all tag filters.", false);
});

// Initial render on load
syncUI("");