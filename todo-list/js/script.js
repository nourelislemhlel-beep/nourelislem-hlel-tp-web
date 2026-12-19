// To-Do List : gestion des tâches avec sauvegarde dans localStorage
(function () {
  "use strict";

  var STORAGE_KEY = "todo-list-tasks";

  // --- Éléments du DOM ---
  var form = document.getElementById("task-form");
  var input = document.getElementById("task-input");
  var errorMessage = document.getElementById("form-error");
  var list = document.getElementById("task-list");
  var emptyMessage = document.getElementById("empty-message");
  var counter = document.getElementById("counter");
  var clearDoneButton = document.getElementById("clear-done");
  var filterButtons = document.querySelectorAll(".filter");

  // --- État de l'application ---
  var tasks = loadTasks();
  var currentFilter = "all";
  var editingId = null;

  // --- Persistance ---
  function loadTasks() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch (e) {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      // Stockage indisponible : l'application continue sans sauvegarde.
    }
  }

  // --- Logique ---
  function addTask(text) {
    tasks.push({ id: Date.now(), text: text, done: false });
    saveTasks();
    render();
  }

  function findTask(id) {
    return tasks.find(function (task) { return task.id === id; });
  }

  function toggleTask(id) {
    var task = findTask(id);
    if (task) {
      task.done = !task.done;
      saveTasks();
      render();
    }
  }

  function deleteTask(id) {
    tasks = tasks.filter(function (task) { return task.id !== id; });
    saveTasks();
    render();
  }

  function updateTask(id, text) {
    var task = findTask(id);
    if (task && text !== "") {
      task.text = text;
      saveTasks();
    }
    editingId = null;
    render();
  }

  function visibleTasks() {
    return tasks.filter(function (task) {
      if (currentFilter === "active") return !task.done;
      if (currentFilter === "done") return task.done;
      return true;
    });
  }

  // --- Affichage ---
  function createTaskItem(task) {
    var li = document.createElement("li");
    li.className = "task" + (task.done ? " is-done" : "");
    li.dataset.id = task.id;

    var checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "Terminer : " + task.text);
    checkbox.dataset.action = "toggle";
    li.appendChild(checkbox);

    if (task.id === editingId) {
      var editField = document.createElement("input");
      editField.type = "text";
      editField.className = "task-edit";
      editField.value = task.text;
      editField.maxLength = 120;
      editField.setAttribute("aria-label", "Modifier la tâche");
      editField.dataset.action = "edit-field";
      li.appendChild(editField);
    } else {
      var text = document.createElement("span");
      text.className = "task-text";
      text.textContent = task.text;
      li.appendChild(text);

      var actions = document.createElement("div");
      actions.className = "task-actions";
      actions.appendChild(createButton("Modifier", "edit", "icon-btn"));
      actions.appendChild(createButton("Supprimer", "delete", "icon-btn delete"));
      li.appendChild(actions);
    }
    return li;
  }

  function createButton(label, action, className) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.dataset.action = action;
    button.textContent = label;
    return button;
  }

  function render() {
    list.textContent = "";
    var shown = visibleTasks();
    shown.forEach(function (task) { list.appendChild(createTaskItem(task)); });

    // Message quand la liste est vide
    var emptyTexts = {
      all: "Aucune tâche pour le moment. Ajoutez-en une ci-dessus.",
      active: "Aucune tâche active.",
      done: "Aucune tâche terminée."
    };
    emptyMessage.hidden = shown.length > 0;
    emptyMessage.textContent = emptyTexts[currentFilter];

    // Compteur de tâches restantes
    var remaining = tasks.filter(function (task) { return !task.done; }).length;
    counter.textContent = remaining + (remaining > 1 ? " tâches restantes" : " tâche restante");

    clearDoneButton.hidden = tasks.length === remaining;

    // Donne le focus au champ de modification s'il est ouvert
    var editField = list.querySelector(".task-edit");
    if (editField) {
      editField.focus();
      editField.select();
    }
  }

  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
    input.classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    errorMessage.hidden = true;
    input.classList.remove("has-error");
    input.removeAttribute("aria-invalid");
  }

  // --- Événements ---
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var text = input.value.trim();
    if (text === "") {
      showError("Écrivez une tâche avant de l’ajouter.");
      input.focus();
      return;
    }
    clearError();
    addTask(text);
    input.value = "";
    input.focus();
  });

  input.addEventListener("input", clearError);

  // Délégation d'événements sur la liste
  list.addEventListener("click", function (event) {
    var li = event.target.closest(".task");
    if (!li) return;
    var id = Number(li.dataset.id);
    var action = event.target.dataset.action;

    if (action === "delete") deleteTask(id);
    else if (action === "edit") { editingId = id; render(); }
    else if (event.target.classList.contains("task-text")) toggleTask(id);
  });

  list.addEventListener("change", function (event) {
    if (event.target.dataset.action === "toggle") {
      toggleTask(Number(event.target.closest(".task").dataset.id));
    }
  });

  list.addEventListener("keydown", function (event) {
    if (event.target.dataset.action !== "edit-field") return;
    var id = Number(event.target.closest(".task").dataset.id);
    if (event.key === "Enter") updateTask(id, event.target.value.trim());
    else if (event.key === "Escape") { editingId = null; render(); }
  });

  // Validation de la modification quand le champ perd le focus
  list.addEventListener("focusout", function (event) {
    if (event.target.dataset.action === "edit-field" && editingId !== null) {
      updateTask(Number(event.target.closest(".task").dataset.id), event.target.value.trim());
    }
  });

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      currentFilter = button.dataset.filter;
      filterButtons.forEach(function (other) {
        var active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
      render();
    });
  });

  clearDoneButton.addEventListener("click", function () {
    tasks = tasks.filter(function (task) { return !task.done; });
    saveTasks();
    render();
  });

  render();
})();
