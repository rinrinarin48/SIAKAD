const express = require('express');
const router = express.Router();
const lecturerController = require('../controllers/lecturer.controller');
const { verifyRole } = require('../middleware/auth.middleware');

// Apply middleware to all routes in this file checking for LECTURER role
router.use(verifyRole('LECTURER'));

// GET /api/lecturer/courses
router.get('/courses', lecturerController.getLecturerCourses);

// POST /api/lecturer/courses/:courseId/grade-weights
router.post('/courses/:courseId/grade-weights', lecturerController.addGradeWeights);

// GET /api/lecturer/courses/:courseId/students
router.get('/courses/:courseId/students', lecturerController.getEnrolledStudents);

// POST /api/lecturer/scores
router.post('/scores', lecturerController.upsertScores);

module.exports = router;
