// Student Management System — client-side only, persisted in localStorage
const STORAGE_KEY = "sms_students";

const listView = document.getElementById("listView");
const formView = document.getElementById("formView");
const studentsBody = document.getElementById("studentsBody");
const emptyState = document.getElementById("emptyState");
const studentsTable = document.getElementById("studentsTable");
const searchInput = document.getElementById("searchInput");
const flashEl = document.getElementById("flash");

const studentForm = document.getElementById("studentForm");
const formTitle = document.getElementById("formTitle");
const studentIdInput = document.getElementById("studentId");
const nameInput = document.getElementById("name");
const rollNumberInput = document.getElementById("rollNumber");
const emailInput = document.getElementById("email");
const courseInput = document.getElementById("course");
const gradeInput = document.getElementById("grade");

function getStudents() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveStudents(students) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function showFlash(message, type = "success") {
  flashEl.textContent = message;
  flashEl.className = `flash ${type}`;
  flashEl.style.display = "block";
  setTimeout(() => {
    flashEl.style.display = "none";
  }, 3000);
}

function showListView() {
  formView.style.display = "none";
  listView.style.display = "block";
  renderStudents();
}

function showFormView(title) {
  listView.style.display = "none";
  formView.style.display = "block";
  formTitle.textContent = title;
}

function renderStudents() {
  const query = searchInput.value.trim().toLowerCase();
  const students = getStudents()
    .slice()
    .reverse()
    .filter((s) => {
      if (!query) return true;
      return (
        s.name.toLowerCase().includes(query) ||
        s.rollNumber.toLowerCase().includes(query) ||
        (s.course || "").toLowerCase().includes(query)
      );
    });

  studentsBody.innerHTML = "";

  if (students.length === 0) {
    studentsTable.style.display = "none";
    emptyState.style.display = "block";
    return;
  }

  studentsTable.style.display = "table";
  emptyState.style.display = "none";

  for (const student of students) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(student.rollNumber)}</td>
      <td>${escapeHtml(student.name)}</td>
      <td>${escapeHtml(student.email) || "-"}</td>
      <td>${escapeHtml(student.course) || "-"}</td>
      <td>${escapeHtml(student.grade) || "-"}</td>
      <td class="actions">
        <button class="btn edit-btn" data-id="${student.id}">Edit</button>
        <button class="btn btn-danger delete-btn" data-id="${student.id}">Delete</button>
      </td>
    `;
    studentsBody.appendChild(tr);
  }
}

function escapeHtml(value) {
  if (!value) return "";
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function resetForm() {
  studentForm.reset();
  studentIdInput.value = "";
}

document.getElementById("addBtn").addEventListener("click", () => {
  resetForm();
  showFormView("Add Student");
});

document.getElementById("backLink").addEventListener("click", (e) => {
  e.preventDefault();
  showListView();
});

document.getElementById("cancelBtn").addEventListener("click", (e) => {
  e.preventDefault();
  showListView();
});

searchInput.addEventListener("input", renderStudents);

studentsBody.addEventListener("click", (e) => {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains("edit-btn")) {
    const student = getStudents().find((s) => s.id === id);
    if (!student) return;
    studentIdInput.value = student.id;
    nameInput.value = student.name;
    rollNumberInput.value = student.rollNumber;
    emailInput.value = student.email || "";
    courseInput.value = student.course || "";
    gradeInput.value = student.grade || "";
    showFormView("Edit Student");
  }

  if (e.target.classList.contains("delete-btn")) {
    const students = getStudents();
    const student = students.find((s) => s.id === id);
    if (!student) return;
    if (!confirm(`Delete ${student.name}?`)) return;
    saveStudents(students.filter((s) => s.id !== id));
    showFlash(`Student '${student.name}' deleted.`, "success");
    renderStudents();
  }
});

studentForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const rollNumber = rollNumberInput.value.trim();
  const email = emailInput.value.trim();
  const course = courseInput.value.trim();
  const grade = gradeInput.value.trim();

  if (!name || !rollNumber) {
    showFlash("Name and Roll Number are required.", "error");
    return;
  }

  const students = getStudents();
  const editingId = studentIdInput.value;

  const duplicate = students.find(
    (s) => s.rollNumber.toLowerCase() === rollNumber.toLowerCase() && s.id !== editingId
  );
  if (duplicate) {
    showFlash(`Roll Number '${rollNumber}' already exists.`, "error");
    return;
  }

  if (editingId) {
    const student = students.find((s) => s.id === editingId);
    student.name = name;
    student.rollNumber = rollNumber;
    student.email = email;
    student.course = course;
    student.grade = grade;
    showFlash(`Student '${name}' updated successfully.`, "success");
  } else {
    students.push({
      id: crypto.randomUUID(),
      name,
      rollNumber,
      email,
      course,
      grade,
    });
    showFlash(`Student '${name}' added successfully.`, "success");
  }

  saveStudents(students);
  showListView();
});

showListView();
