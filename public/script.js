document.addEventListener('DOMContentLoaded', () => {
    const addForm = document.getElementById('addStudentForm');
    const editForm = document.getElementById('editStudentForm');
    const tableBody = document.getElementById('studentTableBody');
    const searchInput = document.getElementById('searchInput');
    const searchForm = document.getElementById('searchForm');
    const modal = document.getElementById('editModal');
    const closeBtn = document.querySelector('.close-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    let allStudents = [];

    // Theme management
    const applyTheme = () => {
        const isDarkMode = localStorage.getItem('darkMode') === 'true';
        themeToggle.checked = isDarkMode;
        if (isDarkMode) {
            body.classList.add('dark-mode');
        } else {
            body.classList.remove('dark-mode');
        }
    };

    themeToggle.addEventListener('change', () => {
        if (themeToggle.checked) {
            body.classList.add('dark-mode');
            localStorage.setItem('darkMode', 'true');
        } else {
            body.classList.remove('dark-mode');
            localStorage.setItem('darkMode', 'false');
        }
    });

    // Fetch and display students
    const fetchStudents = async () => {
        try {
            const response = await fetch('/students');
            allStudents = await response.json();
            displayStudents(allStudents);
        } catch (error) {
            console.error('Failed to fetch students:', error);
        }
    };

    const displayStudents = (students) => {
        tableBody.innerHTML = '';
        students.forEach(student => {
            const row = `
                <tr>
                    <td>${student.studentId}</td>
                    <td>${student.fullName}</td>
                    <td>${student.gender || ''}</td>
                    <td>${student.gmail || ''}</td>
                    <td>${student.program || ''}</td>
                    <td>${student.yearLevel || ''}</td>
                    <td>${student.university || ''}</td>
                    <td class="action-cell">
                        <button class="edit-btn" data-id="${student.studentId}">Edit</button>
                        <button class="delete-btn" data-id="${student.studentId}">Delete</button>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    };

    // Add new student
    addForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const studentData = {
            studentId: document.getElementById('studentId').value,
            fullName: document.getElementById('fullName').value,
            gender: document.getElementById('gender').value,
            gmail: document.getElementById('gmail').value,
            program: document.getElementById('program').value,
            yearLevel: document.getElementById('yearLevel').value,
            university: document.getElementById('university').value,
        };
        try {
            await fetch('/students', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData),
            });
            addForm.reset();
            fetchStudents();
        } catch (error) {
            console.error('Failed to add student:', error);
        }
    });

    // Edit and delete buttons
    tableBody.addEventListener('click', async (event) => {
        const target = event.target;
        const id = target.dataset.id;
        if (target.classList.contains('delete-btn')) {
            if (confirm(`Are you sure you want to delete student ID ${id}?`)) {
                try {
                    await fetch(`/students/${id}`, { method: 'DELETE' });
                    fetchStudents();
                } catch (error) {
                    console.error('Failed to delete student:', error);
                }
            }
        }
        if (target.classList.contains('edit-btn')) {
            const studentToEdit = allStudents.find(s => s.studentId === id);
            openEditModal(studentToEdit);
        }
    });

    // Search functionality
    searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const searchTerm = searchInput.value.toLowerCase();
        const filteredStudents = allStudents.filter(student =>
            student.fullName.toLowerCase().includes(searchTerm) ||
            student.studentId.toLowerCase().includes(searchTerm) ||
            (student.program && student.program.toLowerCase().includes(searchTerm))
        );
        displayStudents(filteredStudents);
    });

    searchInput.addEventListener('input', () => {
        if (searchInput.value === '') {
            displayStudents(allStudents);
        }
    });

    // Edit form submission
    editForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const originalId = document.getElementById('editStudentIdOriginal').value;
        const studentData = {
            studentId: document.getElementById('editStudentId').value,
            fullName: document.getElementById('editFullName').value,
            gender: document.getElementById('editGender').value,
            gmail: document.getElementById('editGmail').value,
            program: document.getElementById('editProgram').value,
            yearLevel: document.getElementById('editYearLevel').value,
            university: document.getElementById('editUniversity').value,
        };
        try {
            await fetch(`/students/${originalId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
            closeEditModal();
            fetchStudents();
        } catch (error) {
            console.error('Failed to update student:', error);
        }
    });

    // Modal functions
    const openEditModal = (student) => {
        document.getElementById('editStudentIdOriginal').value = student.studentId;
        document.getElementById('editStudentId').value = student.studentId;
        document.getElementById('editFullName').value = student.fullName;
        document.getElementById('editGender').value = student.gender || '';
        document.getElementById('editGmail').value = student.gmail || '';
        document.getElementById('editProgram').value = student.program || '';
        document.getElementById('editYearLevel').value = student.yearLevel || '';
        document.getElementById('editUniversity').value = student.university || '';
        modal.style.display = 'block';
    };

    const closeEditModal = () => {
        modal.style.display = 'none';
    };

    closeBtn.addEventListener('click', closeEditModal);
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeEditModal();
        }
    });

    // Initialize
    applyTheme();
    fetchStudents();
});

// LLM Chat UI
document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    const chatBox = document.getElementById('chatBox');
    const chatStatus = document.getElementById('chatStatus');
    const chatToggle = document.getElementById('chat-toggle');
    const chatWidget = document.getElementById('chat-widget');
    const chatHeader = document.getElementById('chat-header');

    let isCollapsed = true;

    // Initialize as collapsed
    chatWidget.classList.add('collapsed');

    // Toggle chat widget
    const toggleChat = () => {
        isCollapsed = !isCollapsed;
        if (isCollapsed) {
            chatWidget.classList.add('collapsed');
        } else {
            chatWidget.classList.remove('collapsed');
            chatInput.focus();
        }
    };

    chatToggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleChat();
    });

    chatHeader.addEventListener('click', (e) => {
        if (e.target === chatHeader || e.target.classList.contains('chat-title')) {
            toggleChat();
        }
    });

    const appendMessage = (who, text) => {
        const msg = document.createElement('div');
        msg.className = 'chat-message ' + (who === 'user' ? 'user-msg' : 'llm-msg');
        msg.setAttribute('data-text', text);
        chatBox.appendChild(msg);
        chatBox.scrollTop = chatBox.scrollHeight;
    };

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text) return;

        appendMessage('user', text);
        chatInput.value = '';
        chatStatus.innerText = 'Thinking...';

        try {
            const resp = await fetch('/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });

            if (!resp.ok) {
                const err = await resp.json().catch(() => ({}));
                const msg = err.error || 'Chat request failed.';
                appendMessage('assistant', msg);
                chatStatus.innerText = '';
                return;
            }

            const data = await resp.json();
            appendMessage('assistant', data.reply || data.error || 'No reply.');
        } catch (error) {
            appendMessage('assistant', 'Error contacting server.');
        } finally {
            chatStatus.innerText = '';
        }
    });
});