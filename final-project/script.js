// =========================================================
// The Grief of Dads — script.js
// Story sharing on the About page.
// This file is loaded on every page, so it only runs when
// the story form is actually on the page.
// =========================================================
const SUPABASE_URL = "https://fokrxbpjpqlkkcannath.supabase.co";
const SUPABASE_KEY = "sb_publishable_eDFrIx2nQXtRtkHu3I6Now_B-Jx21Ys";

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("story-form");
  const list = document.getElementById("story-list");

  // Not on the About page? Do nothing.
  if (!form || !list) {
    return;
  }

  const nameInput = document.getElementById("storyName");
  const storyInput = document.getElementById("storyText");
  const charCount = document.getElementById("charCount");
  const status = document.getElementById("formStatus");

  const STORAGE_KEY = "griefOfDadsStories";
  const MAX_LENGTH = 3000;

  // ---------- Saving and loading ----------

  // Read saved stories from the browser. Returns an empty list
  // if nothing is saved yet or storage isn't available.
  function loadStories() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Could not load stories:", error);
      return [];
    }
  }

  // Save the full list of stories. Returns true if it worked.
  function saveStories(stories) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stories));
      return true;
    } catch (error) {
      console.error("Could not save stories:", error);
      return false;
    }
  }

  // ---------- Showing stories on the page ----------

  function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  // Builds one story card. textContent is used everywhere so
  // anything a visitor types is shown as plain text, never as HTML.
  function createStoryCard(story) {
    const article = document.createElement("article");
    article.className = "story";

    const heading = document.createElement("h3");
    heading.textContent = story.name;

    const date = document.createElement("time");
    date.dateTime = story.date;
    date.textContent = formatDate(story.date);

    article.appendChild(heading);
    article.appendChild(date);

    // Keep the writer's paragraph breaks.
    story.text.split(/\n\s*\n/).forEach(function (paragraph) {
      const p = document.createElement("p");
      p.textContent = paragraph.trim();
      article.appendChild(p);
    });

    return article;
  }

  function renderStories() {
    const stories = loadStories();
    list.innerHTML = "";

    if (stories.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-stories";
      empty.textContent = "No stories have been shared yet. When you're ready, yours can be the first.";
      list.appendChild(empty);
      return;
    }

    // Newest stories first.
    stories
      .slice()
      .reverse()
      .forEach(function (story) {
        list.appendChild(createStoryCard(story));
      });
  }

  // ---------- Form behaviour ----------

  function showStatus(message, isError) {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  }

  // Live character count under the story box.
  storyInput.addEventListener("input", function () {
    charCount.textContent = storyInput.value.length + " / " + MAX_LENGTH;
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const text = storyInput.value.trim();

    if (name === "") {
      showStatus("Please add your name before sharing.", true);
      nameInput.focus();
      return;
    }

    if (text === "") {
      showStatus("Please write your story before sharing.", true);
      storyInput.focus();
      return;
    }

    const stories = loadStories();
    stories.push({
      name: name,
      text: text,
      date: new Date().toISOString(),
    });

    if (!saveStories(stories)) {
      showStatus("Your story couldn't be saved in this browser. Please try again.", true);
      return;
    }

    form.reset();
    charCount.textContent = "0 / " + MAX_LENGTH;
    showStatus("Thank you for sharing. Your story is now below.", false);
    renderStories();
    document.getElementById("stories").scrollIntoView({ behavior: "smooth" });
  });

  // Show any saved stories when the page loads.
  renderStories();
});
