(function() {
    let tasks = [];
    let editingId = null;

    const taskList = document.getElementById('taskList');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const taskForm = document.getElementById('taskForm');
    const taskTitleInput = document.getElementById('taskTitle');
    const taskDateInput = document.getElementById('taskDate');
    const cancelBtn = document.getElementById('cancelBtn');

    function loadTasks() {
        const stored = localStorage.getItem('mahami_tasks');
        if (stored) {
            tasks = JSON.parse(stored);
        } else {
            tasks = [
                { id: 1, title: 'قراءة كتاب', date: '2026-07-01', completed: false },
                { id: 2, title: 'دراسة', date: '2026-07-02', completed: false },
                { id: 3, title: 'تمارين رياضة', date: '2026-07-03', completed: false },
                { id: 4, title: 'إنهاء المشروع النهائي', date: '2026-07-04', completed: false }
            ];
            saveTasks();
        }
        render();
    }

    function saveTasks() {
        localStorage.setItem('mahami_tasks', JSON.stringify(tasks));
    }

    function render() {
        if (!taskList) return;
        if (tasks.length === 0) {
            taskList.innerHTML = '<li class="empty-msg">لا توجد مهام حالياً</li>';
            return;
        }
        taskList.innerHTML = tasks.map(task => `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <div class="task-info">
                    <span class="task-title">${task.title}</span>
                    <span class="task-date">${formatDate(task.date)} <i class="far fa-calendar-alt"></i></span>
                </div>
                <div class="task-actions">
                    <button class="circle-btn edit-btn" data-action="edit" data-id="${task.id}" title="تعديل"><i class="fas fa-pen"></i></button>
                    <button class="circle-btn ${task.completed ? 'status-x' : 'status-check'}" data-action="toggle" data-id="${task.id}" title="تغيير الحالة"><i class="fas ${task.completed ? 'fa-times' : 'fa-check'}"></i></button>
                    <button class="circle-btn delete-btn" data-action="delete" data-id="${task.id}" title="حذف"><i class="fas fa-trash"></i></button>
                </div>
            </li>
        `).join('');
    }

    function formatDate(dateStr) {
        if (!dateStr) return '';
        const parts = dateStr.split('-');
        return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : dateStr;
    }

    function toggleComplete(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            render();
        }
    }

    function deleteTask(id) {
        if (confirm('هل أنت متأكد من حذف هذه المهمة؟')) {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            render();
        }
    }

    function openModal(editId = null) {
        editingId = editId;
        if (editId) {
            const task = tasks.find(t => t.id === editId);
            if (task) {
                modalTitle.textContent = 'تعديل المهمة';
                taskTitleInput.value = task.title;
                taskDateInput.value = task.date;
            }
        } else {
            modalTitle.textContent = 'إضافة مهمة جديدة';
            taskTitleInput.value = '';
            taskDateInput.value = '';
        }
        modalOverlay.style.display = 'flex';
    }

    function closeModal() {
        modalOverlay.style.display = 'none';
    }

    document.getElementById('addBtn').addEventListener('click', () => openModal());
    cancelBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    taskList.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const action = btn.dataset.action;
        const id = Number(btn.dataset.id);
        if (action === 'toggle') toggleComplete(id);
        else if (action === 'delete') deleteTask(id);
        else if (action === 'edit') openModal(id);
    });

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = taskTitleInput.value.trim();
        const date = taskDateInput.value;
        if (!title || !date) {
            alert('يرجى ملء جميع الحقول');
            return;
        }
        if (editingId) {
            const task = tasks.find(t => t.id === editingId);
            if (task) {
                task.title = title;
                task.date = date;
            }
        } else {
            const newId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
            tasks.push({
                id: newId,
                title,
                date,
                completed: false
            });
        }
        saveTasks();
        render();
        closeModal();
    });

    loadTasks();
})();