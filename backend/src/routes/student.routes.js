const express = require('express');
const router = express.Router();
const studentController = require('../controllers/student.controller');
const { verifyRole } = require('../middleware/auth.middleware');

// Apply middleware to all routes in this file checking for STUDENT role
router.use(verifyRole('STUDENT'));

// GET /api/student/dashboard
router.get('/dashboard', studentController.getDashboard);

// GET /api/student/courses/:courseId/grades
router.get('/courses/:courseId/grades', studentController.getCourseGrades);

module.exports = router;
