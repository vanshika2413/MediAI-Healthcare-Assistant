const User = require('../models/User');
const ChatHistory = require('../models/ChatHistory');
const SymptomAnalysis = require('../models/SymptomAnalysis');
const MedicalReport = require('../models/MedicalReport');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get system administration dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getSystemStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalChats = await ChatHistory.countDocuments();
    const totalSymptomChecks = await SymptomAnalysis.countDocuments();
    const totalReports = await MedicalReport.countDocuments();

    // Fetch action type distribution for chart rendering
    const actionDistribution = await ActivityLog.aggregate([
      { $group: { _id: '$action', count: { $sum: 1 } } }
    ]);

    // Format action stats nicely
    const actionChartData = actionDistribution.map(item => ({
      name: item._id.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()),
      value: item.count
    }));

    // Fetch recent activity log
    const recentActivity = await ActivityLog.find()
      .populate('user', 'name email')
      .sort({ timestamp: -1 })
      .limit(10);

    // Fetch registrations over time (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const registrationsByDate = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          role: 'user'
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const registrationChartData = registrationsByDate.map(item => ({
      date: item._id,
      users: item.count
    }));

    res.json({
      success: true,
      stats: {
        totals: {
          users: totalUsers,
          chats: totalChats,
          symptomChecks: totalSymptomChecks,
          reports: totalReports
        },
        actionDistribution: actionChartData,
        registrationTrend: registrationChartData,
        recentActivity
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getSystemStats
};
