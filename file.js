const APP_KEY = "com.miguelndesign-jpg.folders";
const KNOWN_KEY = "com.miguelndesign-jpg.folders.known";

const api = new SNApi();
let currentNote = null;

const pathEl = document.getElementById("path");
const input = document.getElementById("folderInput");
const list = document.getElementById("folderList");
const saveBtn = document.getElementById("saveBtn");

function getKnownFolders() {
  return JSON.parse(localStorage.getItem(KNOWN_KEY) || "[]");
}

function rememberFolder(path) {
  const known = getKnownFolders();
  if (path && !known.includes(path)) {
    known.push(path);
    known.sort();
    localStorage.setItem(KNOWN_KEY, JSON.stringify(known));
  }
  renderKnown();
}

function renderKnown() {
  list.innerHTML = "";
  getKnownFolders().forEach((f) => {
    const opt = document.createElement("option");
    opt.value = f;
    list.appendChild(opt);
  });
}

function showPath(folder) {
  if (!folder) {
    pathEl.textContent = "No folder set";
    return;
  }
  // Breadcrumb: Work/Projects -> Work > Projects
  pathEl.textContent = "📁 " + folder.split("/").join(" › ");
}

function cleanPath(raw) {
  return raw
    .split("/")
    .map((s) => s.trim())
    .filter(Boolean)
    .join("/");
}

api.initialize();

api.subscribe((note) => {
  currentNote = note;
  const folder = note?.appData?.[APP_KEY]?.folder || "";
  input.value = folder;
  showPath(folder);
});

saveBtn.addEventListener("click", () => {
  if (!currentNote) return;
  const folder = cleanPath(input.value);
  currentNote.appData = currentNote.appData || {};
  currentNote.appData[APP_KEY] = { folder };
  api.saveNote(currentNote); // confirm this method name in the library docs
  showPath(folder);
  rememberFolder(folder);
});

renderKnown();
