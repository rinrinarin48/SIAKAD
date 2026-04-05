const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get courses taught by the logged-in lecturer
const getLecturerCourses = async (req, res) => {
  try {
    const lecturerId = req.user.id; // From auth middleware

    const enrollments = await prisma.courseEnrollment.findMany({
      where: { userId: lecturerId },
      include: { course: true }
    });

    const courses = enrollments.map(e => e.course);
    res.status(200).json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Add grade weights for a specific course
const addGradeWeights = async (req, res) => {
  try {
    const { courseId } = req.params;
    const weights = req.body; // Array of { componentName, weightPercentage }

    // Validate input payload
    if (!Array.isArray(weights) || weights.length === 0) {
      return res.status(400).json({ message: 'Weights must be a non-empty array' });
    }

    // Validate total weight exactly 100%
    const totalWeight = weights.reduce((sum, w) => sum + parseFloat(w.weightPercentage), 0);
    if (totalWeight !== 100) {
      return res.status(400).json({ message: `Total weight must be exactly 100%. Current total: ${totalWeight}%` });
    }

    // First delete existing weights for this course
    await prisma.gradeWeight.deleteMany({
      where: { courseId: parseInt(courseId) }
    });

    // Bulk insert new weights
    const toInsert = weights.map(w => ({
      courseId: parseInt(courseId),
      componentName: w.componentName,
      weightPercentage: parseFloat(w.weightPercentage)
    }));

    await prisma.gradeWeight.createMany({
      data: toInsert
    });

    res.status(201).json({ message: 'Grade weights added successfully' });
  } catch (error) {
    console.error('Error adding grade weights:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get list of students enrolled in a specific course
const getEnrolledStudents = async (req, res) => {
  try {
    const { courseId } = req.params;

    const enrollments = await prisma.courseEnrollment.findMany({
      where: { 
        courseId: parseInt(courseId),
        user: { role: 'STUDENT' }
      },
      include: {
        user: {
          select: { id: true, name: true, username: true } // Exclude password
        }
      }
    });

    const students = enrollments.map(e => e.user);
    res.status(200).json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Upsert student scores
const upsertScores = async (req, res) => {
  try {
    // Body expecting: { studentId, courseId, gradeWeightId, score }
    const { studentId, courseId, gradeWeightId, score } = req.body;

    if (!studentId || !courseId || !gradeWeightId || score === undefined) {
      return res.status(400).json({ message: 'Missing required parameters' });
    }

    const upsertedScore = await prisma.studentScore.upsert({
      where: {
        studentId_courseId_gradeWeightId: {
          studentId: parseInt(studentId),
          courseId: parseInt(courseId),
          gradeWeightId: parseInt(gradeWeightId)
        }
      },
      update: {
        score: parseFloat(score)
      },
      create: {
        studentId: parseInt(studentId),
        courseId: parseInt(courseId),
        gradeWeightId: parseInt(gradeWeightId),
        score: parseFloat(score)
      }
    });

    res.status(200).json({ message: 'Score upserted successfully', data: upsertedScore });
  } catch (error) {
    console.error('Error upserting scores:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getLecturerCourses,
  addGradeWeights,
  getEnrolledStudents,
  upsertScores
};
