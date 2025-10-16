const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies and serve static files
app.use(express.json());
app.use(express.static('public'));

const dataPath = path.join(__dirname, 'data/students.json');

// Helper function to read data
const readStudents = () => {
    try {
        const data = fs.readFileSync(dataPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // If the file doesn't exist or is empty, return an empty array
        return [];
    }
};

// Helper function to write data
const writeStudents = (data) => {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// --- API Routes ---

// GET /students → return all students
app.get('/students', (req, res) => {
    const students = readStudents();
    res.json(students);
});

// POST /students → add a student
app.post('/students', (req, res) => {
    const students = readStudents();
    const newStudent = req.body;
    
    // Simple validation
    if (!newStudent.studentId || !newStudent.fullName) {
        return res.status(400).send({ message: 'Student ID and Full Name are required.' });
    }

    students.push(newStudent);
    writeStudents(students);
    res.status(201).send(newStudent);
});

// DELETE /students/:id → delete a student
app.delete('/students/:id', (req, res) => {
    let students = readStudents();
    const studentIdToDelete = req.params.id;
    
    const filteredStudents = students.filter(student => student.studentId !== studentIdToDelete);

    if (students.length === filteredStudents.length) {
        return res.status(404).send({ message: 'Student not found.' });
    }

    writeStudents(filteredStudents);
    res.status(200).send({ message: 'Student deleted successfully.' });
});

// PUT /students/:id → update a student
app.put('/students/:id', (req, res) => {
    let students = readStudents();
    const studentIdToUpdate = req.params.id;
    const updatedData = req.body;
    
    const studentIndex = students.findIndex(student => student.studentId === studentIdToUpdate);

    if (studentIndex === -1) {
        return res.status(404).send({ message: 'Student not found.' });
    }

    // Update the existing student's data with the new data
    students[studentIndex] = { ...students[studentIndex], ...updatedData };
    
    writeStudents(students);
    res.status(200).send({ message: 'Student updated successfully.', student: students[studentIndex] });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});