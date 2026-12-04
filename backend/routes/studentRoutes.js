const express = require("express");
const router = express.Router();

const Student = require("../models/Student");

// GET - Get all students
router.get("/", async (req, res) => {
    try {
        const students = await Student.find();
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch students" });
    }
});

// POST - Add student
router.post("/", async (req, res) => {
    try {
        const { name, course, marks } = req.body;

        if (!name?.trim() || !course?.trim() ||
            marks === "" || marks === undefined || marks === null) {
            return res.status(400).json({
                message: "Name, course and marks are required"
            });
        }

        const numericMarks = Number(marks);

        if (!Number.isFinite(numericMarks) ||
            numericMarks < 0 || numericMarks > 100) {
            return res.status(400).json({
                message: "Marks must be between 0 and 100"
            });
        }

        const student = await Student.create({
            name,
            course,
            marks: numericMarks
        });

        res.status(201).json(student);
    } catch (error) {
        res.status(500).json({ message: "Unable to add student" });
    }
});

// PUT - Update student
router.put("/:id", async (req, res) => {
    try {
        const { name, course, marks } = req.body;

        if (!name?.trim() || !course?.trim() ||
            marks === "" || marks === undefined || marks === null) {
            return res.status(400).json({
                message: "Name, course and marks are required"
            });
        }

        const numericMarks = Number(marks);

        if (!Number.isFinite(numericMarks) ||
            numericMarks < 0 || numericMarks > 100) {
            return res.status(400).json({
                message: "Marks must be between 0 and 100"
            });
        }

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { name, course, marks: numericMarks },
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json(student);
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ message: "Invalid student ID" });
        }

        res.status(500).json({ message: "Unable to update student" });
    }
});

// DELETE - Delete student
router.delete("/:id", async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully"
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ message: "Invalid student ID" });
        }

        res.status(500).json({ message: "Unable to delete student" });
    }
});

module.exports = router;