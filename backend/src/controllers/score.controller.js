const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createScore = async (req, res) => {
  try {
    const { nama, matkul, nilai } = req.body;

    if (!nama || !matkul || nilai === undefined) {
      return res.status(400).json({ message: 'nama, matkul, dan nilai diperlukan' });
    }

    const student = await prisma.user.findUnique({
      where: { name: nama }
    });

    if (!student) {
      return res.status(404).json({ message: 'Mahasiswa tidak ditemukan' });
    }

    const course = await prisma.course.findUnique({
      where: { name: matkul }
    });

    if (!course) {
      return res.status(404).json({ message: 'Mata kuliah tidak ditemukan' });
    }

    const gradeWeight = await prisma.gradeWeight.findFirst({
      where: { courseId: course.id }
    });

    if (!gradeWeight) {
      return res.status(400).json({ message: 'Belum ada komponen penilaian untuk mata kuliah ini' });
    }

    const createdScore = await prisma.studentScore.create({
      data: {
        studentId: student.id,
        courseId: course.id,
        gradeWeightId: gradeWeight.id,
        score: parseFloat(nilai)
      }
    });

    res.status(201).json({ message: 'Nilai berhasil disimpan', data: createdScore });
  } catch (error) {
    console.error('Error creating student score:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  createScore
};
