const STAFF_LIST = [
  "HOD - Computer Science",
  "Assistant Professor (DSA)",
  "Assistant Professor (Operating Systems)",
  "Assistant Professor (DBMS)",
  "Visiting Faculty (AI/ML)",
  "Lab Assistant (Lab 4)",
  "Lab Assistant (Electronics Lab)",
  "IT Support Team",
  "Network Administrator",
  "Exam Cell Coordinator",
  "Academic Coordinator",
  "Training & Placement Officer",
  "Placement Cell Intern",
  "Hostel Warden (Block-B)",
  "Assistant Hostel Warden",
  "Mess Supervisor",
  "Mess Cook (Night Shift)",
  "Canteen Owner",
  "Chief Estate Manager",
  "Electrician (On Call)",
  "Security Guard (Main Gate)",
  "Security Guard (Night Shift)",
  "Library Incharge",
  "Library Assistant",
  "Administrative Office",
  "Accounts Department",
  "Scholarship Office",
  "Transport Incharge",
  "Bus Driver (Route 3)",
  "Sweeper (Morning Shift)",
];
let USERS = [
  {
    username: "admin",
    password: "admin123",
    role: "admin",
    name: "HOD-CSE (Admin)",
  },
  { username: "user1", password: "pass1", role: "user", name: "Rahul Sharma" },
  { username: "user2", password: "pass2", role: "user", name: "Sneha Kapoor" },
  { username: "user3", password: "pass3", role: "user", name: "Aryan Verma" },
];

let complaints = [
  {
    id: "CMP-001",
    title: "Hostel Block-B Wi-Fi is literally dead",
    category: "Infrastructure",
    priority: "High",
    status: "In Progress",
    desc: "The Wi-Fi in the boys hostel (Block B) has been down since last night. We have internal exams coming up and we can’t even access the study materials on the portal. Please fix ASAP.",
    date: "2026-05-01",
    name: "Rahul Sharma",
    email: "rahul.sharma@college.edu.in",
    owner: "user1",
    assignedTo: "",
    attachments: ["speedtest_error.png"],
    comments: [
      {
        author: "HOD-CSE (Admin)",
        role: "admin",
        text: "The IT team is checking the router on the 2nd floor.",
        time: "2026-05-02 10:30",
      },
    ],
  },
  {
    id: "CMP-002",
    title: "Quality of Paneer in Mess is questionable",
    category: "Healthcare",
    priority: "Medium",
    status: "Open",
    desc: "The dinner served yesterday was barely edible. The paneer felt like rubber and multiple students are complaining of stomach issues today. We need a quality check on the kitchen supplies.",
    date: "2026-05-03",
    name: "Sneha Kapoor",
    email: "sneha.k@college.edu.in",
    owner: "user2",
    assignedTo: "",
    attachments: [],
    comments: [],
  },
  {
    id: "CMP-003",
    title: "Lab 4 Computer No. 12 GPU issue",
    category: "Education",
    priority: "High",
    status: "Resolved",
    desc: "The dedicated GPU on PC No. 12 in the AI/ML lab is not being detected. It is impossible to run any CUDA-based models for our final year project.",
    date: "2026-04-25",
    name: "Aryan Verma",
    email: "aryan.v@college.edu.in",
    owner: "user3",
    assignedTo: "admin",
    attachments: ["device_manager_screenshot.jpg"],
    comments: [
      {
        author: "HOD-CSE (Admin)",
        role: "admin",
        text: "Graphics drivers updated and hardware re-seated. Ready for use.",
        time: "2026-04-27 14:00",
      },
    ],
  },
  {
    id: "CMP-004",
    title: "Water Cooler on 3rd floor smells like rust",
    category: "Infrastructure",
    priority: "Medium",
    status: "Closed",
    desc: "The water from the cooler near the CSE department staff room has a weird metallic taste. It’s been weeks since the filter was changed.",
    date: "2026-04-20",
    name: "Rahul Sharma",
    email: "rahul.sharma@college.edu.in",
    owner: "user1",
    assignedTo: "",
    attachments: [],
    comments: [],
  },
  {
    id: "CMP-005",
    title: "Library AC not cooling during peak afternoon",
    category: "Infrastructure",
    priority: "Low",
    status: "Open",
    desc: "It’s peak summer and the central AC in the reading room is barely working. It gets super suffocating when the library is full of students prepping for May finals.",
    date: "2026-05-04",
    name: "Sneha Kapoor",
    email: "sneha.k@college.edu.in",
    owner: "user2",
    assignedTo: "",
    attachments: [],
    comments: [],
  },
];

let nextId = 6;
const genId = () => `CMP-${String(nextId++).padStart(3, "0")}`;
const todayStr = () => new Date().toISOString().split("T")[0];
const nowStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

let currentUser = null;
let currentView = "portal";
let currentFilter = "All";
let selectedId = null;
let adminSortCol = "date";
let adminSortDir = "desc";
let pendingAttachments = [];
let notifications = [];
let unreadNotifCount = 0;

document.getElementById("auth-user").addEventListener("keydown", (e) => {
  if (e.key === "Enter") document.getElementById("auth-pass").focus();
});
document.getElementById("auth-pass").addEventListener("keydown", (e) => {
  if (e.key === "Enter") login();
});
document.getElementById("login-btn").addEventListener("click", login);

function showLoginPanel() {
  document.getElementById("panel-login").style.display = "";
  document.getElementById("panel-register").style.display = "none";
}
function showRegisterPanel() {
  document.getElementById("panel-login").style.display = "none";
  document.getElementById("panel-register").style.display = "";
}

function registerUser() {
  const name = document.getElementById("reg-name").value.trim();
  const username = document.getElementById("reg-user").value.trim();
  const password = document.getElementById("reg-pass").value;
  const errEl = document.getElementById("reg-error");
  errEl.style.display = "none";
  if (!name || !username || !password) {
    showAuthError(errEl, "All fields are required.");
    return;
  }
  if (USERS.find((u) => u.username === username)) {
    showAuthError(errEl, "Username already exists.");
    return;
  }
  if (password.length < 4) {
    showAuthError(errEl, "Password must be at least 4 characters.");
    return;
  }
  USERS.push({ username, password, role: "user", name });
  showLoginPanel();
  document.getElementById("auth-user").value = username;
  showToast("Account created! Please sign in.");
}

function showAuthError(el, msg) {
  el.textContent = msg;
  el.style.display = "block";
  el.classList.add("visible");
  setTimeout(() => {
    el.classList.remove("visible");
    el.style.display = "none";
  }, 3500);
}

function login() {
  const u = document.getElementById("auth-user").value.trim();
  const p = document.getElementById("auth-pass").value;
  const errEl = document.getElementById("auth-error");
  const found = USERS.find((x) => x.username === u && x.password === p);
  if (!found) {
    errEl.classList.add("visible");
    document.getElementById("auth-pass").value = "";
    setTimeout(() => errEl.classList.remove("visible"), 3000);
    return;
  }
  currentUser = {
    username: found.username,
    role: found.role,
    name: found.name,
  };
  document.getElementById("auth-screen").style.transition =
    "opacity 0.35s ease";
  document.getElementById("auth-screen").style.opacity = "0";
  setTimeout(() => {
    document.getElementById("auth-screen").style.display = "none";
    initApp();
  }, 350);
}

function logout() {
  currentUser = null;
  selectedId = null;
  currentFilter = "All";
  currentView = "portal";
  notifications = [];
  unreadNotifCount = 0;
  document.getElementById("app").classList.remove("visible");
  document.getElementById("app").style.display = "none";
  const as = document.getElementById("auth-screen");
  as.style.display = "flex";
  as.style.opacity = "0";
  requestAnimationFrame(() => {
    as.style.transition = "opacity 0.3s";
    as.style.opacity = "1";
  });
  document.getElementById("auth-user").value = "";
  document.getElementById("auth-pass").value = "";
  showLoginPanel();
}
function initApp() {
  const av = document.getElementById("nav-avatar");
  av.textContent = currentUser.name[0].toUpperCase();
  av.className =
    "user-avatar " +
    (currentUser.role === "admin" ? "avatar-admin" : "avatar-user");
  document.getElementById("nav-username").textContent = currentUser.name;
  const rb = document.getElementById("nav-role");
  rb.textContent = currentUser.role;
  rb.className =
    "user-role-badge " +
    (currentUser.role === "admin" ? "role-admin" : "role-user");

  document.querySelectorAll(".nav-tab.admin-tab").forEach((t) => {
    t.classList.toggle("show", currentUser.role === "admin");
  });

  const appEl = document.getElementById("app");
  appEl.style.display = "flex";
  appEl.classList.add("visible");
  updateStats();
  switchView("portal");
  setFilter("All", document.querySelector(".filter-btn"));

  if (currentUser.role === "user") {
    const myComplaints = complaints.filter(
      (c) => c.owner === currentUser.username && c.status !== "Open",
    );
    myComplaints.forEach((c) => {
      addNotif(`Your complaint ${c.id} is now "${c.status}".`, false);
    });
  } else {
    const highOpen = complaints.filter(
      (c) => c.priority === "High" && c.status === "Open",
    );
    highOpen.forEach((c) => {
      addNotif(`High priority complaint ${c.id} is still Open.`, false);
    });
  }
  renderNotifPanel();
}
enderNotifPanel();
function toggleTheme() {
  const html = document.documentElement;
  const isLight = html.dataset.theme === "light";
  html.dataset.theme = isLight ? "dark" : "light";
  document.getElementById("theme-icon-moon").style.display = isLight
    ? ""
    : "none";
  document.getElementById("theme-icon-sun").style.display = isLight
    ? "none"
    : "";
}

function addNotif(text, unread = true) {
  notifications.unshift({ text, time: nowStr(), unread });
  if (unread) {
    unreadNotifCount++;
    const badge = document.getElementById("notif-count");
    badge.style.display = "";
    badge.textContent = unreadNotifCount;
  }
}

function toggleNotifPanel() {
  const panel = document.getElementById("notif-panel");
  const isOpen = panel.style.display !== "none";
  panel.style.display = isOpen ? "none" : "";
  if (!isOpen) {
    unreadNotifCount = 0;
    notifications.forEach((n) => (n.unread = false));
    document.getElementById("notif-count").style.display = "none";
    renderNotifPanel();
  }

  document.getElementById("user-menu").style.display = "none";
}

function renderNotifPanel() {
  const list = document.getElementById("notif-list");
  if (!notifications.length) {
    list.innerHTML = '<div class="notif-empty">No notifications</div>';
    return;
  }
  list.innerHTML = notifications
    .map(
      (n) => `
    <div class="notif-item${n.unread ? " unread" : ""}">
      <div>${n.text}</div>
      <div class="notif-item-time">${n.time}</div>
    </div>
  `,
    )
    .join("");
}

function toggleUserMenu() {
  const menu = document.getElementById("user-menu");
  const isOpen = menu.style.display !== "none";
  menu.style.display = isOpen ? "none" : "";
  document.getElementById("notif-panel").style.display = "none";
}
function closeUserMenu() {
  document.getElementById("user-menu").style.display = "none";
}

document.addEventListener("click", (e) => {
  if (!e.target.closest("#notif-wrap"))
    document.getElementById("notif-panel").style.display = "none";
  if (!e.target.closest("#user-menu-btn") && !e.target.closest("#user-menu"))
    closeUserMenu();
});

function openPasswordModal() {
  document.getElementById("pw-modal").classList.add("open");
}
function closePwModal() {
  document.getElementById("pw-modal").classList.remove("open");
  ["pw-current", "pw-new", "pw-confirm"].forEach(
    (id) => (document.getElementById(id).value = ""),
  );
  document.getElementById("pw-error").classList.remove("show");
}
function changePassword() {
  const curr = document.getElementById("pw-current").value;
  const nw = document.getElementById("pw-new").value;
  const conf = document.getElementById("pw-confirm").value;
  const errEl = document.getElementById("pw-error");
  errEl.classList.remove("show");
  const user = USERS.find((u) => u.username === currentUser.username);
  if (!user || user.password !== curr) {
    errEl.textContent = "Current password is incorrect.";
    errEl.classList.add("show");
    return;
  }
  if (nw.length < 4) {
    errEl.textContent = "New password must be at least 4 characters.";
    errEl.classList.add("show");
    return;
  }
  if (nw !== conf) {
    errEl.textContent = "Passwords do not match.";
    errEl.classList.add("show");
    return;
  }
  user.password = nw;
  closePwModal();
  showToast("Password updated successfully.");
}

function switchView(v) {
  if (
    (v === "admin" || v === "analytics" || v === "users") &&
    currentUser.role !== "admin"
  ) {
    showToast("Access denied. Admin privileges required.", "err");
    return;
  }
  currentView = v;
  selectedId = null;
  const views = ["portal", "admin", "analytics", "users"];
  views.forEach((name) => {
    const el = document.getElementById("view-" + name);
    if (el) el.style.display = name === v ? "block" : "none";
  });
  if (document.getElementById("detail-panel"))
    document.getElementById("detail-panel").style.display = "none";
  document
    .querySelectorAll(".nav-tab")
    .forEach((t) => t.classList.toggle("active", t.dataset.view === v));
  if (v === "admin") renderAdmin();
  if (v === "analytics") renderAnalytics();
  if (v === "users") renderUsers();
}

function setFilter(f, btn) {
  currentFilter = f;
  selectedId = null;
  if (document.getElementById("detail-panel"))
    document.getElementById("detail-panel").style.display = "none";
  document
    .querySelectorAll(".filter-btn")
    .forEach((b) => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderCards();
  if (currentView === "admin") renderAdmin();
}

function updateStats() {
  const src =
    currentUser.role === "admin"
      ? complaints
      : complaints.filter((c) => c.owner === currentUser.username);
  const counts = {
    All: src.length,
    Open: 0,
    "In Progress": 0,
    Resolved: 0,
    Closed: 0,
  };
  src.forEach((c) => {
    if (counts[c.status] !== undefined) counts[c.status]++;
  });
  document.getElementById("stat-total").textContent = counts.All;
  document.getElementById("stat-open").textContent = counts.Open;
  document.getElementById("stat-progress").textContent = counts["In Progress"];
  document.getElementById("stat-resolved").textContent = counts.Resolved;
  document.getElementById("fc-all").textContent = counts.All;
  document.getElementById("fc-open").textContent = counts.Open;
  document.getElementById("fc-progress").textContent = counts["In Progress"];
  document.getElementById("fc-resolved").textContent = counts.Resolved;
  document.getElementById("fc-closed").textContent = counts.Closed;
}
function getFiltered() {
  const search = (
    document.getElementById("portal-search")?.value || ""
  ).toLowerCase();
  const pool =
    currentUser.role === "admin"
      ? complaints
      : complaints.filter((c) => c.owner === currentUser.username);
  const sortVal = document.getElementById("sort-select")?.value || "date-desc";
  let filtered = pool.filter((c) => {
    const matchFilter = currentFilter === "All" || c.status === currentFilter;
    const matchSearch =
      !search ||
      c.title.toLowerCase().includes(search) ||
      c.id.toLowerCase().includes(search) ||
      c.category.toLowerCase().includes(search);
    return matchFilter && matchSearch;
  });
  const priOrder = { High: 0, Medium: 1, Low: 2 };
  const statusOrder = { Open: 0, "In Progress": 1, Resolved: 2, Closed: 3 };
  filtered.sort((a, b) => {
    if (sortVal === "date-desc") return b.date.localeCompare(a.date);
    if (sortVal === "date-asc") return a.date.localeCompare(b.date);
    if (sortVal === "priority")
      return priOrder[a.priority] - priOrder[b.priority];
    if (sortVal === "status")
      return statusOrder[a.status] - statusOrder[b.status];
    return 0;
  });
  return filtered;
}

function renderCards() {
  const list = document.getElementById("cards-list");
  const filtered = getFiltered();
  if (!filtered.length) {
    list.innerHTML = `<div class="empty"><h3>No complaints found</h3><p>Try adjusting your filter or search query.</p></div>`;
    return;
  }
  list.innerHTML = filtered
    .map((c, i) => {
      const canEdit =
        currentUser.role === "admin" ||
        (c.owner === currentUser.username && c.status === "Open");
      const assignedLabel = c.assignedTo
        ? `<span class="card-assigned">→ ${getUserName(c.assignedTo)}</span>`
        : "";
      const attachBadge =
        c.attachments && c.attachments.length
          ? `<span class="cat-tag">📎 ${c.attachments.length}</span>`
          : "";
      const commentBadge =
        c.comments && c.comments.length
          ? `<span class="cat-tag">💬 ${c.comments.length}</span>`
          : "";
      return `
    <div class="card${selectedId === c.id ? " selected" : ""}"
         style="animation-delay:${i * 0.04}s"
         onclick="selectCard('${c.id}')">
      <div class="card-top">
        <div class="card-id">${c.id}</div>
        <div class="card-info">
          <div class="card-title">${c.title}</div>
          <div class="card-excerpt">${c.desc.slice(0, 110)}${c.desc.length > 110 ? "..." : ""}</div>
          <div class="card-meta">
            ${statusBadge(c.status)}${priBadge(c.priority)}
            <span class="cat-tag">${c.category}</span>
            ${assignedLabel}${attachBadge}${commentBadge}
            <span class="card-date">${c.date}</span>
          </div>
        </div>
      </div>
    </div>`;
    })
    .join("");
}

function getUserName(username) {
  const u = USERS.find((x) => x.username === username);
  return u ? u.name : username;
}

function selectCard(id) {
  if (selectedId === id) {
    selectedId = null;
    renderCards();
    renderDetailPanel();
    return;
  }
  selectedId = id;
  renderCards();
  renderDetailPanel();
}

function renderDetailPanel() {
  const panel = document.getElementById("detail-panel");
  if (!selectedId) {
    panel.style.display = "none";
    return;
  }
  const c = complaints.find((x) => x.id === selectedId);
  if (!c) {
    panel.style.display = "none";
    return;
  }
  const isAdmin = currentUser.role === "admin";
  const canEdit =
    isAdmin || (c.owner === currentUser.username && c.status === "Open");
  const statuses = ["Open", "In Progress", "Resolved", "Closed"];
  const si = statuses.indexOf(c.status);
  const tlHTML = statuses
    .map((s, i) => {
      let cls = "";
      if (i < si) cls = "done";
      else if (i === si) cls = "current done";
      return `<div class="tl-step ${cls}"><div class="tl-dot ${i <= si ? "done" : ""}"></div><div class="tl-name">${s}</div></div>`;
    })
    .join("");

  const actionBtns = isAdmin
    ? statuses
        .filter((s) => s !== c.status)
        .map(
          (s) =>
            `<button class="btn-secondary" onclick="updateStatus('${c.id}','${s}')">Mark ${s}</button>`,
        )
        .join("")
    : "";

  const attachHTML =
    c.attachments && c.attachments.length
      ? `<div class="attachments-block"><div class="attachments-label">Attachments</div><div class="attach-chip-list">${c.attachments
          .map((a) => `<span class="attach-chip">📎 ${a}</span>`)
          .join("")}</div></div>`
      : "";

  const commentsHTML = `
    <div class="comments-block">
      <div class="comments-title">Activity Thread (${(c.comments || []).length})</div>
      <div class="comment-list" id="comment-list-${c.id}">
        ${(c.comments || [])
          .map(
            (cm) => `
          <div class="comment-item">
            <div class="comment-meta">
              <span class="comment-author">${cm.author}</span>
              <span class="comment-role-tag comment-role-${cm.role}">${cm.role}</span>
              <span class="comment-time">${cm.time}</span>
            </div>
            <div class="comment-text">${cm.text}</div>
          </div>
        `,
          )
          .join("")}
        ${!(c.comments || []).length ? '<div style="font-size:12px;color:var(--muted);padding:8px 0">No comments yet.</div>' : ""}
      </div>
      <div class="comment-input-row">
        <input class="comment-input" id="comment-input-${c.id}" placeholder="Add a comment…" onkeydown="if(event.key==='Enter')postComment('${c.id}')" />
        <button class="btn-comment" onclick="postComment('${c.id}')">Post</button>
      </div>
    </div>`;

  const editBtn = canEdit
    ? `<button class="btn-secondary" onclick="openEditForm('${c.id}')">Edit</button>`
    : "";
  const printBtn = `<button class="btn-secondary" onclick="printComplaint('${c.id}')">⎙ Export</button>`;

  panel.style.display = "block";
  panel.innerHTML = `
    <div class="detail-panel">
      <div class="detail-top">
        <div>
          <div class="detail-title">${c.title}</div>
          <div class="detail-id">${c.id} &middot; Filed ${c.date}</div>
        </div>
        <button class="close-btn" onclick="selectCard('${c.id}')">&#10005;</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${statusBadge(c.status)}${priBadge(c.priority)}<span class="cat-tag">${c.category}</span>
      </div>
      <div class="detail-desc">${c.desc}</div>
      <div class="detail-grid">
        <div class="dg-item"><div class="dg-label">Filed By</div><div class="dg-val">${c.name}</div><div style="font-size:11px;color:var(--muted2);margin-top:3px">${c.email}</div></div>
        <div class="dg-item"><div class="dg-label">Category</div><div class="dg-val">${c.category}</div></div>
        <div class="dg-item"><div class="dg-label">Assigned To</div><div class="dg-val">${c.assignedTo ? getUserName(c.assignedTo) : '<span style="color:var(--muted)">Unassigned</span>'}</div></div>
      </div>
      ${attachHTML}
      <div class="divider"></div>
      <div class="dg-label" style="margin-bottom:10px">Progress Timeline</div>
      <div class="timeline">${tlHTML}</div>
      <div class="detail-actions">${actionBtns}${editBtn}${printBtn}</div>
      <div class="divider"></div>
      ${commentsHTML}
    </div>`;
}

function postComment(id) {
  const input = document.getElementById(`comment-input-${id}`);
  const text = input.value.trim();
  if (!text) return;
  const c = complaints.find((x) => x.id === id);
  if (!c) return;
  if (!c.comments) c.comments = [];
  c.comments.push({
    author: currentUser.name,
    role: currentUser.role,
    text,
    time: nowStr(),
  });
  input.value = "";
  renderDetailPanel();
  if (currentView === "admin") renderAdmin();

  if (currentUser.role === "admin" && c.owner !== currentUser.username) {
    addNotif(`Admin commented on your complaint ${id}.`);
    renderNotifPanel();
  }
}

function printComplaint(id) {
  const c = complaints.find((x) => x.id === id);
  if (!c) return;
  const text = [
    `OCMS — Complaint Export`,
    `=`.repeat(40),
    `ID: ${c.id}`,
    `Title: ${c.title}`,
    `Date: ${c.date}`,
    `Status: ${c.status}`,
    `Priority: ${c.priority}`,
    `Category: ${c.category}`,
    ``,
    `Filed By: ${c.name} <${c.email}>`,
    `Assigned To: ${c.assignedTo ? getUserName(c.assignedTo) : "Unassigned"}`,
    ``,
    `Description:`,
    c.desc,
    ``,
    `Attachments: ${(c.attachments || []).join(", ") || "None"}`,
    ``,
    `Activity Thread:`,
    ...(c.comments || []).map(
      (cm) => `[${cm.time}] ${cm.author} (${cm.role}): ${cm.text}`,
    ),
    ``,
    `=`.repeat(40),
    `Exported: ${nowStr()}`,
  ].join("\n");

  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${id}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Complaint ${id} exported.`);
}

function adminSort(col) {
  if (adminSortCol === col)
    adminSortDir = adminSortDir === "asc" ? "desc" : "asc";
  else {
    adminSortCol = col;
    adminSortDir = "asc";
  }
  renderAdmin();
}

function renderAdmin() {
  if (currentUser.role !== "admin") return;
  const search = (
    document.getElementById("admin-search")?.value || ""
  ).toLowerCase();
  let filtered = complaints.filter((c) => {
    const mf = currentFilter === "All" || c.status === currentFilter;
    const ms =
      !search ||
      c.title.toLowerCase().includes(search) ||
      c.id.toLowerCase().includes(search) ||
      c.category.toLowerCase().includes(search) ||
      c.name.toLowerCase().includes(search);
    return mf && ms;
  });
  const priOrder = { High: 0, Medium: 1, Low: 2 };
  const statusOrder = { Open: 0, "In Progress": 1, Resolved: 2, Closed: 3 };
  filtered.sort((a, b) => {
    let av, bv;
    if (adminSortCol === "priority") {
      av = priOrder[a.priority];
      bv = priOrder[b.priority];
    } else if (adminSortCol === "status") {
      av = statusOrder[a.status];
      bv = statusOrder[b.status];
    } else {
      av = a[adminSortCol] || "";
      bv = b[adminSortCol] || "";
    }
    return adminSortDir === "asc" ? (av > bv ? 1 : -1) : av < bv ? 1 : -1;
  });

  const tbody = document.getElementById("admin-tbody");
  const empty = document.getElementById("admin-empty");
  const countEl = document.getElementById("admin-count");
  if (countEl)
    countEl.textContent = `${filtered.length} record${filtered.length !== 1 ? "s" : ""}`;
  if (!filtered.length) {
    tbody.innerHTML = "";
    empty.style.display = "flex";
    return;
  }
  empty.style.display = "none";

  const staffOptions = USERS.filter((u) => u.role !== "admin" || true)
    .map(
      (u) =>
        `<option value="${u.username}"${u.username === "admin" ? "" : ""}>${u.name}</option>`,
    )
    .join("");

  tbody.innerHTML = filtered
    .map(
      (c) => `
    <tr>
      <td>${c.id}</td>
      <td style="max-width:160px;overflow:hidden;text-overflow:ellipsis">${c.title}</td>
      <td><span class="cat-tag">${c.category}</span></td>
      <td>${priBadge(c.priority)}</td>
      <td>
        <select class="status-select" onchange="updateStatus('${c.id}', this.value)">
          ${["Open", "In Progress", "Resolved", "Closed"].map((s) => `<option${s === c.status ? " selected" : ""}>${s}</option>`).join("")}
        </select>
      </td>
      <td>
        <!-- THIS IS THE FIX: Using STAFF_LIST for assignment -->
        <select class="assign-select" onchange="assignComplaint('${c.id}', this.value)">
          <option value="">— Unassigned —</option>
          ${STAFF_LIST.map(
            (staff) => `
            <option value="${staff}" ${c.assignedTo === staff ? "selected" : ""}>${staff}</option>
          `,
          ).join("")}
        </select>
      </td>
      <td><div style="font-size:12px">${c.name}</div><div style="font-size:11px;color:var(--muted2)">${c.email}</div></td>
      <td style="font-size:11px;color:var(--muted)">${c.date}</td>
      <td>
        <div class="tbl-actions">
          <button class="btn-print" onclick="printComplaint('${c.id}')">Export</button>
          <button class="btn-del" onclick="confirmDelete('${c.id}')">Delete</button>
        </div>
      </td>
    </tr>
  `,
    )
    .join("");
}

function assignComplaint(id, username) {
  const c = complaints.find((x) => x.id === id);
  if (!c) return;
  c.assignedTo = username;
  showToast(
    `Complaint ${id} assigned to ${username ? getUserName(username) : "nobody"}.`,
  );
  if (username) {
    addNotif(`Complaint ${id} has been assigned to ${getUserName(username)}.`);
    renderNotifPanel();
  }
  renderCards();
}

function updateStatus(id, status) {
  if (currentUser.role !== "admin") {
    showToast("Permission denied.", "err");
    return;
  }
  const idx = complaints.findIndex((c) => c.id === id);
  if (idx === -1) return;
  const oldStatus = complaints[idx].status;
  complaints[idx].status = status;
  if (!complaints[idx].comments) complaints[idx].comments = [];
  complaints[idx].comments.push({
    author: "System",
    role: "admin",
    text: `Status changed from "${oldStatus}" to "${status}".`,
    time: nowStr(),
  });
  addNotif(`Complaint ${id} status changed to "${status}".`);
  renderNotifPanel();
  updateStats();
  renderCards();
  renderDetailPanel();
  if (currentView === "admin") renderAdmin();
  if (currentView === "analytics") renderAnalytics();
  showToast(`Status updated to "${status}".`);
}

function confirmDelete(id) {
  showConfirm(
    "Delete Complaint",
    `Are you sure you want to permanently delete complaint ${id}? This action cannot be undone.`,
    () => deleteComplaint(id),
  );
}

function deleteComplaint(id) {
  if (currentUser.role !== "admin") {
    showToast("Permission denied.", "err");
    return;
  }
  complaints = complaints.filter((c) => c.id !== id);
  if (selectedId === id) {
    selectedId = null;
    document.getElementById("detail-panel").style.display = "none";
  }
  updateStats();
  renderCards();
  renderAdmin();
  if (currentView === "analytics") renderAnalytics();
  showToast(`Complaint ${id} deleted.`);
}

let confirmCallback = null;
function showConfirm(title, body, cb) {
  document.getElementById("confirm-title").textContent = title;
  document.getElementById("confirm-body").textContent = body;
  confirmCallback = cb;
  document.getElementById("confirm-modal").classList.add("open");
}
function closeConfirm() {
  document.getElementById("confirm-modal").classList.remove("open");
  confirmCallback = null;
}
document.getElementById("confirm-ok-btn").addEventListener("click", () => {
  if (confirmCallback) confirmCallback();
  closeConfirm();
});

function openForm() {
  pendingAttachments = [];
  document.getElementById("f-editing-id").value = "";
  document.getElementById("form-modal-title").textContent =
    "Submit a Complaint";
  document.getElementById("form-submit-btn").textContent = "Submit Complaint";
  document.getElementById("f-name").value = currentUser.name;
  document.getElementById("f-email").value = "";
  document.getElementById("f-title").value = "";
  document.getElementById("f-desc").value = "";
  document.getElementById("f-cat").value = "Infrastructure";
  document.getElementById("f-pri").value = "Medium";
  document.getElementById("f-attach-input").value = "";
  renderAttachChips();
  document.getElementById("form-error").classList.remove("show");
  document.getElementById("form-modal").classList.add("open");
  document.getElementById("f-title").focus();
}

function openEditForm(id) {
  const c = complaints.find((x) => x.id === id);
  if (!c) return;
  if (currentUser.role !== "admin" && c.status !== "Open") {
    showToast("Only open complaints can be edited.", "err");
    return;
  }
  pendingAttachments = [...(c.attachments || [])];
  document.getElementById("f-editing-id").value = id;
  document.getElementById("form-modal-title").textContent =
    `Edit Complaint ${id}`;
  document.getElementById("form-submit-btn").textContent = "Save Changes";
  document.getElementById("f-title").value = c.title;
  document.getElementById("f-name").value = c.name;
  document.getElementById("f-email").value = c.email;
  document.getElementById("f-desc").value = c.desc;
  document.getElementById("f-cat").value = c.category;
  document.getElementById("f-pri").value = c.priority;
  document.getElementById("f-attach-input").value = "";
  renderAttachChips();
  document.getElementById("form-error").classList.remove("show");
  document.getElementById("form-modal").classList.add("open");
  document.getElementById("f-title").focus();
}

function closeForm() {
  document.getElementById("form-modal").classList.remove("open");
  document.getElementById("form-error").classList.remove("show");
  pendingAttachments = [];
}

function addAttachment() {
  const input = document.getElementById("f-attach-input");
  const val = input.value.trim();
  if (!val) return;
  val
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean)
    .forEach((fn) => {
      if (!pendingAttachments.includes(fn)) pendingAttachments.push(fn);
    });
  input.value = "";
  renderAttachChips();
}

function removeAttachment(name) {
  pendingAttachments = pendingAttachments.filter((a) => a !== name);
  renderAttachChips();
}

function renderAttachChips() {
  document.getElementById("attach-list").innerHTML = pendingAttachments
    .map(
      (a) =>
        `<span class="attach-chip">📎 ${a} <button class="rm" onclick="removeAttachment('${a}')">×</button></span>`,
    )
    .join("");
}

function submitComplaint() {
  const title = document.getElementById("f-title").value.trim();
  const name = document.getElementById("f-name").value.trim();
  const email = document.getElementById("f-email").value.trim();
  const desc = document.getElementById("f-desc").value.trim();
  const cat = document.getElementById("f-cat").value;
  const pri = document.getElementById("f-pri").value;
  const editingId = document.getElementById("f-editing-id").value;
  const errEl = document.getElementById("form-error");
  if (!title || !name || !email || !desc) {
    errEl.classList.add("show");
    return;
  }
  errEl.classList.remove("show");

  if (editingId) {
    const idx = complaints.findIndex((c) => c.id === editingId);
    if (idx === -1) return;
    complaints[idx] = {
      ...complaints[idx],
      title,
      name,
      email,
      category: cat,
      priority: pri,
      desc,
      attachments: [...pendingAttachments],
    };
    if (!complaints[idx].comments) complaints[idx].comments = [];
    complaints[idx].comments.push({
      author: currentUser.name,
      role: currentUser.role,
      text: "Complaint details updated.",
      time: nowStr(),
    });
    closeForm();
    updateStats();
    renderCards();
    renderDetailPanel();
    if (currentView === "admin") renderAdmin();
    showToast(`Complaint ${editingId} updated.`);
  } else {
    const nc = {
      id: genId(),
      title,
      name,
      email,
      category: cat,
      priority: pri,
      status: "Open",
      desc,
      date: todayStr(),
      owner: currentUser.username,
      assignedTo: "",
      attachments: [...pendingAttachments],
      comments: [],
    };
    complaints.unshift(nc);
    closeForm();
    updateStats();
    renderCards();
    if (currentView === "admin") renderAdmin();
    if (currentView === "analytics") renderAnalytics();
    showToast(`Complaint ${nc.id} submitted successfully.`);
    if (currentUser.role !== "admin") {
      addNotif(`Your complaint ${nc.id} has been submitted and is Open.`);
      renderNotifPanel();
    }
  }
}

function renderAnalytics() {
  const total = complaints.length;
  const open = complaints.filter((c) => c.status === "Open").length;
  const progress = complaints.filter((c) => c.status === "In Progress").length;
  const resolved = complaints.filter((c) => c.status === "Resolved").length;
  const closed = complaints.filter((c) => c.status === "Closed").length;

  document.getElementById("an-total").textContent = total;
  document.getElementById("an-open").textContent = open;
  document.getElementById("an-progress").textContent = progress;
  document.getElementById("an-resolved").textContent = resolved;
  document.getElementById("analytics-updated").textContent =
    `Updated: ${nowStr()}`;
  const maxStatus = Math.max(open, progress, resolved, closed, 1);
  const statusData = [
    { label: "Open", val: open, color: "var(--blue)" },
    { label: "In Progress", val: progress, color: "var(--accent)" },
    { label: "Resolved", val: resolved, color: "var(--green)" },
    { label: "Closed", val: closed, color: "var(--muted)" },
  ];
  document.getElementById("bar-status").innerHTML = statusData
    .map(
      (d) => `
    <div class="bar-row">
      <div class="bar-row-label">${d.label}</div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${((d.val / maxStatus) * 100).toFixed(1)}%;background:${d.color}"></div>
      </div>
      <div class="bar-val">${d.val}</div>
    </div>`,
    )
    .join("");

  const priData = [
    {
      label: "High",
      val: complaints.filter((c) => c.priority === "High").length,
      color: "var(--red)",
    },
    {
      label: "Medium",
      val: complaints.filter((c) => c.priority === "Medium").length,
      color: "var(--orange)",
    },
    {
      label: "Low",
      val: complaints.filter((c) => c.priority === "Low").length,
      color: "var(--muted)",
    },
  ];
  renderDonut("donut-priority", priData);
  document.getElementById("donut-legend").innerHTML = priData
    .map(
      (d) => `
    <div class="donut-legend-item">
      <div class="donut-legend-dot" style="background:${d.color}"></div>
      <div>${d.label}: <strong>${d.val}</strong></div>
    </div>`,
    )
    .join("");

  const cats = {};
  complaints.forEach((c) => {
    cats[c.category] = (cats[c.category] || 0) + 1;
  });
  const catEntries = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const maxCat = Math.max(...catEntries.map((e) => e[1]), 1);
  document.getElementById("bar-category").innerHTML = catEntries
    .map(
      ([label, val]) => `
    <div class="bar-row">
      <div class="bar-row-label">${label}</div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${((val / maxCat) * 100).toFixed(1)}%;background:var(--accent)"></div>
      </div>
      <div class="bar-val">${val}</div>
    </div>`,
    )
    .join("");

  const resRates = catEntries
    .map(([cat]) => {
      const catTotal = complaints.filter((c) => c.category === cat).length;
      const catResolved = complaints.filter(
        (c) =>
          c.category === cat &&
          (c.status === "Resolved" || c.status === "Closed"),
      ).length;
      return {
        cat,
        pct: catTotal ? Math.round((catResolved / catTotal) * 100) : 0,
      };
    })
    .slice(0, 5);
  document.getElementById("resolution-rate").innerHTML = resRates
    .map(
      (r) => `
    <div class="resolution-row">
      <div class="resolution-label">${r.cat.slice(0, 10)}</div>
      <div class="resolution-bar-wrap">
        <div class="resolution-bar" style="width:${r.pct}%;background:${r.pct >= 70 ? "var(--green)" : r.pct >= 40 ? "var(--orange)" : "var(--red)"}"></div>
      </div>
      <div class="resolution-pct">${r.pct}%</div>
    </div>`,
    )
    .join("");

  const highOpen = complaints.filter(
    (c) => c.priority === "High" && c.status === "Open",
  );
  const highList = document.getElementById("high-pri-list");
  if (!highOpen.length) {
    highList.innerHTML =
      '<div class="high-pri-empty">✓ No high priority open complaints.</div>';
  } else {
    highList.innerHTML = highOpen
      .map(
        (c) => `
      <div class="high-pri-item">
        <div class="high-pri-item-title">${c.title}</div>
        <div class="high-pri-item-meta">${c.id} &middot; ${c.date}</div>
      </div>`,
      )
      .join("");
  }
}

function renderDonut(id, data) {
  const svg = document.getElementById(id);
  const total = data.reduce((s, d) => s + d.val, 0);
  if (!total) {
    svg.innerHTML =
      '<text x="100" y="108" text-anchor="middle" fill="var(--muted)" font-size="13">No data</text>';
    return;
  }
  const cx = 100,
    cy = 100,
    r = 70,
    innerR = 46;
  let startAngle = -Math.PI / 2;
  const paths = data
    .filter((d) => d.val > 0)
    .map((d) => {
      const angle = (d.val / total) * 2 * Math.PI;
      const endAngle = startAngle + angle;
      const x1 = cx + r * Math.cos(startAngle),
        y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle),
        y2 = cy + r * Math.sin(endAngle);
      const ix1 = cx + innerR * Math.cos(endAngle),
        iy1 = cy + innerR * Math.sin(endAngle);
      const ix2 = cx + innerR * Math.cos(startAngle),
        iy2 = cy + innerR * Math.sin(startAngle);
      const large = angle > Math.PI ? 1 : 0;
      const path = `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerR} ${innerR} 0 ${large} 0 ${ix2} ${iy2} Z`;
      startAngle = endAngle;
      return `<path d="${path}" fill="${d.color}" opacity="0.85"/>`;
    });
  svg.innerHTML =
    paths.join("") +
    `<text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="var(--text)" font-size="22" font-weight="700" font-family="var(--head)">${total}</text>
     <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="var(--muted)" font-size="10">total</text>`;
}

function renderUsers() {
  const tbody = document.getElementById("users-tbody");
  tbody.innerHTML = USERS.map((u) => {
    const userComplaints = complaints.filter(
      (c) => c.owner === u.username,
    ).length;
    return `<tr>
      <td style="font-size:12px">${u.username}</td>
      <td style="font-size:13px">${u.name}</td>
      <td><span class="role-tag ${u.role === "admin" ? "role-admin" : "role-user"}">${u.role}</span></td>
      <td style="font-size:12px">${userComplaints}</td>
      <td>
        ${
          u.username !== currentUser.username
            ? `<button class="btn-del" onclick="confirmDeleteUser('${u.username}')">Remove</button>`
            : `<span style="font-size:11px;color:var(--muted)">(you)</span>`
        }
      </td>
    </tr>`;
  }).join("");
}

function openAddUserModal() {
  document.getElementById("add-user-modal").classList.add("open");
}
function closeAddUserModal() {
  document.getElementById("add-user-modal").classList.remove("open");
}
function addUser() {
  const name = document.getElementById("au-name").value.trim();
  const username = document.getElementById("au-user").value.trim();
  const password = document.getElementById("au-pass").value;
  const role = document.getElementById("au-role").value;
  const errEl = document.getElementById("add-user-error");
  errEl.classList.remove("show");
  if (!name || !username || !password) {
    errEl.textContent = "All fields required.";
    errEl.classList.add("show");
    return;
  }
  if (USERS.find((u) => u.username === username)) {
    errEl.textContent = "Username already exists.";
    errEl.classList.add("show");
    return;
  }
  USERS.push({ username, password, role, name });
  closeAddUserModal();
  renderUsers();
  showToast(`User "${name}" added as ${role}.`);
}

function confirmDeleteUser(username) {
  showConfirm(
    "Remove User",
    `Remove user "${getUserName(username)}"? Their complaints will remain.`,
    () => deleteUser(username),
  );
}
function deleteUser(username) {
  if (username === currentUser.username) {
    showToast("Cannot remove yourself.", "err");
    return;
  }
  USERS = USERS.filter((u) => u.username !== username);
  renderUsers();
  showToast(`User removed.`);
}

function statusBadge(s) {
  const cls =
    {
      Open: "b-open",
      "In Progress": "b-progress",
      Resolved: "b-resolved",
      Closed: "b-closed",
    }[s] || "b-open";
  return `<span class="badge ${cls}">${s}</span>`;
}
function priBadge(p) {
  const cls =
    { High: "pri-high", Medium: "pri-medium", Low: "pri-low" }[p] || "pri-low";
  return `<span class="pri-tag ${cls}">${p}</span>`;
}

function showToast(msg, type = "ok") {
  const wrap = document.getElementById("toasts");
  const el = document.createElement("div");
  el.className = "toast" + (type === "err" ? " err" : "");
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.animation = "toastOut 0.3s ease forwards";
    setTimeout(() => el.remove(), 300);
  }, 3000);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeForm();
    closePwModal();
    closeConfirm();
    closeAddUserModal();
    if (selectedId) {
      selectedId = null;
      renderCards();
      document.getElementById("detail-panel").style.display = "none";
    }
  }
});

["form-modal", "pw-modal", "add-user-modal"].forEach((id) => {
  document.getElementById(id).addEventListener("click", (e) => {
    if (e.target === document.getElementById(id)) {
      document.getElementById(id).classList.remove("open");
    }
  });
});
