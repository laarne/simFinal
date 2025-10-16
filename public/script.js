document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENT SELECTORS ---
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

    // --- THEME SWITCHER LOGIC ---
    // Function to apply theme based on saved preference
    const applyTheme = () => {
        const isDarkMode = localStorage.getItem('darkMode') === 'true';
        themeToggle.checked = isDarkMode;
        if (isDarkMode) {
            body.classList.add('dark-mode');
        } else {
            body.classList.remove('dark-mode');
        }
    };

    // Event listener for the theme toggle
    themeToggle.addEventListener('change', () => {
        if (themeToggle.checked) {
            body.classList.add('dark-mode');
            localStorage.setItem('darkMode', 'true');
        } else {
            body.classList.remove('dark-mode');
            localStorage.setItem('darkMode', 'false');
        }
    });

    // --- DATA FETCHING AND DISPLAY ---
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

    // --- EVENT LISTENERS ---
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

    // --- MODAL FUNCTIONS ---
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

    // --- INITIALIZATION ---
    applyTheme(); // Apply saved theme on page load
    fetchStudents(); // Fetch initial student data
});