import User from '../models/User.js';

// Controller to get admin statistics
export const getStats = async (req, res) => {
  try {
    const [totalUsers, totalStudents, totalTeachers, activeUsers, inactiveUsers] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'teacher' }),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
    ]);

    res.status(200).json({
      totalUsers,
      totalStudents,
      totalTeachers,
      activeUsers,
      inactiveUsers,
    });
  } catch (error) {
    console.error('Error in getStats:', error);
    res.status(500).json({ message: 'Server error while fetching stats' });
  }
};
