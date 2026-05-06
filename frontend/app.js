const noteForm = document.getElementById("noteForm");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const notesList = document.getElementById("notesList");

async function fetchNotes() {
  try {
    const response = await fetch("/api/notes");
    const notes = await response.json();

    renderNotes(notes);
  } catch (error) {
    console.error("Failed to fetch notes:", error);
    notesList.innerHTML = "<p class='empty'>Failed to load notes.</p>";
  }
}

function renderNotes(notes) {
  if (!notes.length) {
    notesList.innerHTML = "<p class='empty'>No notes yet. Add your first note.</p>";
    return;
  }

  notesList.innerHTML = notes
    .map(
      (note) => `
        <div class="note">
          <h3>${escapeHtml(note.title)}</h3>
          <p>${escapeHtml(note.content)}</p>
          <button class="delete-btn" onclick="deleteNote(${note.id})">
            Delete
          </button>
        </div>
      `
    )
    .join("");
}

noteForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!title || !content) {
    alert("Please enter title and content");
    return;
  }

  try {
    await fetch("/api/notes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, content }),
    });

    titleInput.value = "";
    contentInput.value = "";

    fetchNotes();
  } catch (error) {
    console.error("Failed to add note:", error);
    alert("Failed to add note");
  }
});

async function deleteNote(id) {
  try {
    await fetch(`/api/notes/${id}`, {
      method: "DELETE",
    });

    fetchNotes();
  } catch (error) {
    console.error("Failed to delete note:", error);
    alert("Failed to delete note");
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

fetchNotes();