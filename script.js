// User Management App with Validation + Pagination

let isEditingUser = false;
let currentEditUserId = null;
let currentPage = 1;
const pageSize = 5;
let currentDisplayList = [];

// ---------- Validation ----------
function isValidUserId(v) {
  return /^[a-zA-Z0-9]{3,8}$/.test(v);
}
function isValidName(v) {
  return /^[a-zA-Z\s]{2,30}$/.test(v);
}
function isValidEmail(v) {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v);
}
function isValidPhone(v) {
  return /^[7-9][0-9]{9}$/.test(v);
}
function isValidAddress(v) {
  return v.length >= 6;
}

function validateField(fieldId) {
  const input = document.getElementById(fieldId);
  const value = input.value.trim();
  let valid = false;

  if (fieldId === "userId") valid = isValidUserId(value);
  else if (fieldId === "firstName" || fieldId === "lastName")
    valid = isValidName(value);
  else if (fieldId === "email") valid = isValidEmail(value);
  else if (fieldId === "phone") valid = isValidPhone(value);
  else if (fieldId === "address") valid = isValidAddress(value);

  input.classList.remove("is-valid", "is-invalid");
  //if (value == "") input.classList.add("is-invalid");
  if (value !== "") input.classList.add(valid ? "is-valid" : "is-invalid");

  return valid;
}
function validateAll(fields) {
  return fields.every((f) => validateField(f));
}

// ---------- Utilities ----------
function showMessage(text, color) {
  const box = document.getElementById("alertContainer");
  const msg = document.createElement("div");
  const map = {
    green: "alert alert-success",
    red: "alert alert-danger",
    yellow: "alert alert-warning",
    blue: "alert alert-info",
  };
  msg.className = map[color] || "alert alert-info";
  msg.innerHTML =
    text +
    '<button type="button" class="btn-close float-end" onclick="this.parentElement.remove()"></button>';
  box.appendChild(msg);
  setTimeout(() => msg.remove(), 3000);
}
function getAllUsers() {
  return JSON.parse(localStorage.getItem("users") || "[]");
}
function saveAllUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}
function clearForm() {
  ["userId", "firstName", "lastName", "email", "phone", "address"].forEach(
    (id) => {
      const el = document.getElementById(id);
      el.value = "";
      el.classList.remove("is-valid", "is-invalid");
    }
  );
}

// ---------- CRUD ----------
function addUser() {
  const fields = [
    "userId",
    "firstName",
    "lastName",
    "email",
    "phone",
    "address",
  ];
  if (!validateAll(fields)) {
    return showMessage("Please fix errors before adding!", "red");
  }

  // const data = Object.fromEntries(
  //   fields.map((f) => [f, document.getElementById(f).value.trim()])
  // );
  let data = {};
  for (let f of fields) {
    data[f] = document.getElementById(f).value.trim();
  }
  const users = getAllUsers();
  if (users.some((u) => u.userId === data.userId))
    return showMessage("User ID already exists!", "red");

  users.push(data);
  saveAllUsers(users);
  showMessage("User added successfully!", "green");
  clearForm();
  displayUsers();
}
function editUser(userId) {
  const u = getAllUsers().find((x) => x.userId === userId);
  if (!u) return showMessage("User not found!", "red");

  ["userId", "firstName", "lastName", "email", "phone", "address"].forEach(
    (f) => {
      document.getElementById(f).value = u[f];
      document.getElementById(f).classList.remove("is-valid", "is-invalid");
    }
  );
  document.getElementById("userId").disabled = true;

  isEditingUser = true;
  currentEditUserId = userId;
  document.getElementById("addBtn").style.display = "none";
  document.getElementById("saveBtn").style.display = "inline-block";
  document.getElementById("cancelBtn").style.display = "inline-block";
  document.getElementById("searchBtn").style.display = "none";
  document.getElementById("clearBtn").style.display = "none";
}
function saveUser() {
  if (!isEditingUser) return;
  const fields = ["firstName", "lastName", "email", "phone", "address"];
  if (!validateAll(fields))
    return showMessage("Fix errors before saving!", "red");

  // const updated = Object.fromEntries(
  //   fields.map((f) => [f, document.getElementById(f).value.trim()])
  // );
  let updated = {};
  for (let f of fields) {
    updated[f] = document.getElementById(f).value.trim();
  }

  updated.userId = currentEditUserId;

  const users = getAllUsers();
  const idx = users.findIndex((u) => u.userId === currentEditUserId);
  if (idx !== -1) users[idx] = updated;
  saveAllUsers(users);

  showMessage("User updated successfully!", "green");
  stopEditing();
  displayUsers();
}
function cancelEdit() {
  stopEditing();
  showMessage("Editing cancelled.", "blue");
}
function stopEditing() {
  clearForm();
  document.getElementById("userId").disabled = false;
  isEditingUser = false;
  currentEditUserId = null;
  document.getElementById("addBtn").style.display = "inline-block";
  document.getElementById("saveBtn").style.display = "none";
  document.getElementById("cancelBtn").style.display = "none";
  document.getElementById("searchBtn").style.display = "inline-block";
  document.getElementById("clearBtn").style.display = "inline-block";
}
function deleteUser(userId) {
  if (!confirm("Delete this user?")) return;
  const users = getAllUsers().filter((u) => u.userId !== userId);
  saveAllUsers(users);
  showMessage("User deleted successfully!", "green");
  currentPage = Math.min(
    currentPage,
    Math.max(1, Math.ceil(users.length / pageSize))
  );
  displayUsers();
}

// ---------- Rendering + Pagination ----------
function paginate(arr, page, size) {
  return arr.slice((page - 1) * size, page * size);
}
// function renderPagination(totalItems) {
//   const ul = document.getElementById("pagination");
//   ul.innerHTML = "";
//   const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
//   const addItem = (label, page, disabled = false, active = false) => {
//     const li = document.createElement("li");
//     li.className = `page-item ${disabled ? "disabled" : ""} ${
//       active ? "active" : ""
//     }`;
//     const a = document.createElement("a");
//     a.className = "page-link";
//     a.href = "#";
//     a.textContent = label;
//     a.onclick = (e) => {
//       e.preventDefault();
//       if (!disabled && page !== currentPage) {
//         currentPage = page;
//         renderTable(currentDisplayList);
//       }
//     };
//     li.appendChild(a);
//     ul.appendChild(li);
//   };
//   addItem("«", Math.max(1, currentPage - 1), currentPage === 1);
//   for (let p = 1; p <= totalPages; p++) addItem(p, p, false, p === currentPage);
//   addItem(
//     "»",
//     Math.min(totalPages, currentPage + 1),
//     currentPage === totalPages
//   );
// }

function renderPagination(totalItems) {
  const ul = document.getElementById("pagination");
  ul.innerHTML = "";

  const totalPages = Math.ceil(totalItems / pageSize) || 1;

  // Prev button
  const prev = document.createElement("li");
  prev.className = `page-item ${currentPage === 1 ? "disabled" : ""}`;
  prev.innerHTML = `<a class="page-link" href="#">«</a>`;
  prev.onclick = (e) => {
    e.preventDefault();
    if (currentPage > 1) {
      currentPage--;
      renderTable(currentDisplayList);
    }
  };
  ul.appendChild(prev);

  // Numbered pages
  for (let p = 1; p <= totalPages; p++) {
    const li = document.createElement("li");
    li.className = `page-item ${p === currentPage ? "active" : ""}`;
    li.innerHTML = `<a class="page-link" href="#">${p}</a>`;
    li.onclick = (e) => {
      e.preventDefault();
      currentPage = p;
      renderTable(currentDisplayList);
    };
    ul.appendChild(li);
  }

  // Next button
  const next = document.createElement("li");
  next.className = `page-item ${currentPage === totalPages ? "disabled" : ""}`;
  next.innerHTML = `<a class="page-link" href="#">»</a>`;
  next.onclick = (e) => {
    e.preventDefault();
    if (currentPage < totalPages) {
      currentPage++;
      renderTable(currentDisplayList);
    }
  };
  ul.appendChild(next);
}

function renderTable(list, title = "") {
  const tbody = document.querySelector("#userTable tbody");
  tbody.innerHTML = "";
  if (!list.length) {
    document.getElementById("tableSection").style.display = "none";
    return;
  }
  document.getElementById("tableSection").style.display = "block";
  document.getElementById("tableTitle").textContent =
    title || `Users (${list.length} total)`;
  paginate([...list].reverse(), currentPage, pageSize).forEach((user) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="fw-medium">${user.userId}</td>
      <td>${user.firstName}</td>
      <td>${user.lastName}</td>
      <td>${user.email}</td>
      <td>${user.phone}</td>
      <td>${user.address}</td>
      <td><button class="btn btn-info btn-sm" onclick="editUser('${user.userId}')">Edit</button></td>
      <td><button class="btn btn-danger btn-sm" onclick="deleteUser('${user.userId}')">Delete</button></td>`;
    tbody.appendChild(tr);
  });
  renderPagination(list.length);
}
function displayUsers() {
  currentDisplayList = getAllUsers();
  if (!currentDisplayList.length) {
    document.getElementById("tableSection").style.display = "none";
    return;
  }
  currentPage = Math.min(
    currentPage,
    Math.ceil(currentDisplayList.length / pageSize)
  );
  renderTable(
    currentDisplayList,
    `All Users (${currentDisplayList.length} total)`
  );
}

// ---------- Search ----------
function searchUsers() {
  if (isEditingUser) return showMessage("Save/cancel editing first!", "yellow");
  const terms = {};
  ["userId", "firstName", "lastName", "email", "phone", "address"].forEach(
    (f) => {
      const v = document.getElementById(f).value.trim();
      if (v) terms[f] = v.toLowerCase();
    }
  );
  if (!Object.keys(terms).length)
    return showMessage("Enter something to search!", "yellow");
  // const matching = getAllUsers().filter((u) =>
  //   Object.keys(terms).every((k) => u[k].toLowerCase().includes(terms[k]))
  // );
  let matching = [];
  for (let u of getAllUsers()) {
    let ok = true;
    for (let k of Object.keys(terms)) {
      if (!u[k].toLowerCase().includes(terms[k])) {
        ok = false;
        break;
      }
    }
    if (ok) matching.push(u);
  }

  if (!matching.length) return showMessage("No users found!", "blue");
  currentDisplayList = matching;
  currentPage = 1;
  renderTable(matching, `Search Results (${matching.length} found)`);
}

// ---------- Clear ----------
function clearFields() {
  clearForm();
  showMessage("All fields cleared!", "blue");
  displayUsers();
}

// ---------- Init ----------
document.addEventListener("DOMContentLoaded", () => {
  ["userId", "firstName", "lastName", "email", "phone", "address"].forEach(
    (f) => {
      const input = document.getElementById(f);
      input.addEventListener("blur", () => validateField(f));
      input.addEventListener("input", () => {
        if (input.classList.contains("is-invalid")) validateField(f);
      });
    }
  );
  displayUsers();
});
