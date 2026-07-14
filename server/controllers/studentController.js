const mongoose = require('mongoose');  // IMPORTANT: Add this line
const Student = require('../models/Student');

// @desc    Get all students
const getStudents = async (req, res) => {
    try {
        const students = await Student.find().sort({ createdAt: -1 });
        res.json(students);
    } catch (error) {
        console.error('Error in getStudents:', error);
        res.status(500).json({ message: 'Error fetching students', error: error.message });
    }
};

// @desc    Get single student
const getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json(student);
    } catch (error) {
        console.error('Error in getStudentById:', error);
        res.status(500).json({ message: 'Error fetching student', error: error.message });
    }
};

// @desc    Create a student
const createStudent = async (req, res) => {
    try {
        console.log('📝 Attempting to create student:', {
            rollNumber: req.body.rollNumber,
            email: req.body.email
        });
        
        const { rollNumber, email, phone } = req.body;
        
        // Validate phone number (10 digits)
        if (phone && !/^\d{10}$/.test(phone)) {
            return res.status(400).json({ 
                message: 'Phone number must be exactly 10 digits',
                field: 'phone'
            });
        }
        
        // Check if MongoDB is connected
        if (mongoose.connection.readyState !== 1) {
            return res.status(500).json({ message: 'Database not connected' });
        }
        
        // Check if student already exists
        const existingStudent = await Student.findOne({ 
            $or: [{ rollNumber }, { email }] 
        });
        
        if (existingStudent) {
            let duplicateField = '';
            if (existingStudent.rollNumber === rollNumber) {
                duplicateField = 'Roll Number';
            } else if (existingStudent.email === email) {
                duplicateField = 'Email';
            }
            return res.status(400).json({ 
                message: `Student with this ${duplicateField} already exists`,
                field: duplicateField.toLowerCase()
            });
        }
        
        // Create new student
        const student = await Student.create(req.body);
        console.log('✅ Student created successfully:', student._id);
        
        res.status(201).json({ 
            message: 'Student created successfully!', 
            student 
        });
    } catch (error) {
        console.error('❌ Error in createStudent:', error);
        
        // Handle validation errors
        if (error.name === 'ValidationError') {
            const errors = {};
            for (let field in error.errors) {
                errors[field] = error.errors[field].message;
            }
            return res.status(400).json({ 
                message: 'Validation failed',
                errors: errors 
            });
        }
        
        // Handle duplicate key error
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json({ 
                message: `A student with this ${field} already exists`,
                field: field
            });
        }
        
        res.status(500).json({ 
            message: 'Error creating student', 
            error: error.message 
        });
    }
};

// @desc    Update student
const updateStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        
        res.json({ message: 'Student updated successfully', student });
    } catch (error) {
        console.error('Error in updateStudent:', error);
        
        if (error.name === 'ValidationError') {
            const errors = {};
            for (let field in error.errors) {
                errors[field] = error.errors[field].message;
            }
            return res.status(400).json({ 
                message: 'Validation failed',
                errors: errors 
            });
        }
        
        res.status(400).json({ message: 'Error updating student', error: error.message });
    }
};

// @desc    Delete student
const deleteStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        
        res.json({ message: 'Student removed successfully' });
    } catch (error) {
        console.error('Error in deleteStudent:', error);
        res.status(500).json({ message: 'Error deleting student', error: error.message });
    }
};

module.exports = {
    getStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent
};