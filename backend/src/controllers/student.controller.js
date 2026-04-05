const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get student info and total enrolled credits
const getDashboard = async (req, res) => {
  try {
    const studentId = req.user.id;

    // Fetch user basic info
    const studentInfo = await prisma.user.findUnique({
      where: { id: studentId },
      select: { id: true, name: true, username: true, role: true }
    });

    // Fetch enrolled courses
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { userId: studentId },
      include: {
        course: { select: { credits: true } }
      }
    });

    // Calculate total credits
    const totalCredits = enrollments.reduce((sum, e) => sum + e.course.credits, 0);

    res.status(200).json({
      student: studentInfo,
      totalCredits
    });
  } catch (error) {
    console.error('Error in student dashboard:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get detailed scores per component, calculate final weighted score
const getCourseGrades = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { courseId } = req.params;

    // Fetch all grade weights for the course
    const weights = await prisma.gradeWeight.findMany({
      where: { courseId: parseInt(courseId) }
    });

    // Fetch scores for this student in this course
    const scores = await prisma.studentScore.findMany({
      where: {
        studentId: studentId,
        courseId: parseInt(courseId)
      },
      include: {
        gradeWeight: true
      }
    });

    // Process detailed scores
    let finalScore = 0;
    const details = weights.map(w => {
      // Find if student has a score for this component
      const studentScoreData = scores.find(s => s.gradeWeightId === w.id);
      const actualScore = studentScoreData ? parseFloat(studentScoreData.score) : 0;
      
      const weightPercentage = parseFloat(w.weightPercentage);
      const contribution = (actualScore * weightPercentage) / 100;
      
      finalScore += contribution;

      return {
        componentName: w.componentName,
        weightPercentage: weightPercentage,
        actualScore: actualScore,
        contribution: contribution
      };
    });

    res.status(200).json({
      courseId: parseInt(courseId),
      details,
      finalScore: finalScore
    });
  } catch (error) {
    console.error('Error fetching course grades:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getDashboard,
  getCourseGrades
};
