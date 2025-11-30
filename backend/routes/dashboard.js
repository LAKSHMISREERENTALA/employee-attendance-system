const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { authMiddleware } = require('./auth');

// Employee stats
router.get('/employee', authMiddleware, async (req,res)=>{
  try{
    const userId = req.user.id;
    const records = await Attendance.find({ userId }).sort({ date: -1 }).limit(7);
    res.json({ recent: records });
  }catch(err){ console.error(err); res.status(500).send('Server error'); }
});

// Manager stats (simple)
router.get('/manager', authMiddleware, async (req,res)=>{
  try{
    const user = await User.findById(req.user.id);
    if(user.role !== 'manager') return res.status(403).json({ msg: 'Unauthorized' });
    const totalEmployees = await User.countDocuments({ role: 'employee' });
    const today = new Date().toISOString().slice(0,10);
    const presentToday = await Attendance.countDocuments({ date: today });
    res.json({ totalEmployees, presentToday });
  }catch(err){ console.error(err); res.status(500).send('Server error'); }
});

module.exports = router;
