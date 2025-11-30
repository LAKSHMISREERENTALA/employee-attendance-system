const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { authMiddleware } = require('./auth');
const moment = require('moment'); // optional; not added to package.json to keep minimal

// Simple date helper
const todayDate = () => {
  const d = new Date();
  return d.toISOString().slice(0,10); // YYYY-MM-DD
}

// Check-in
router.post('/checkin', authMiddleware, async (req,res)=>{
  try{
    const userId = req.user.id;
    const date = todayDate();
    let record = await Attendance.findOne({ userId, date });
    const now = new Date().toISOString();
    if(record){
      if(record.checkInTime) return res.status(400).json({ msg: 'Already checked in' });
      record.checkInTime = now;
      await record.save();
      return res.json(record);
    }
    // create
    record = new Attendance({ userId, date, checkInTime: now });
    await record.save();
    res.json(record);
  }catch(err){
    console.error(err); res.status(500).send('Server error');
  }
});

// Check-out
router.post('/checkout', authMiddleware, async (req,res)=>{
  try{
    const userId = req.user.id;
    const date = todayDate();
    let record = await Attendance.findOne({ userId, date });
    const now = new Date().toISOString();
    if(!record || !record.checkInTime) return res.status(400).json({ msg: 'You have not checked in' });
    if(record.checkOutTime) return res.status(400).json({ msg: 'Already checked out' });
    record.checkOutTime = now;
    // compute hours (simple)
    const diffMs = new Date(record.checkOutTime) - new Date(record.checkInTime);
    const hours = Math.round((diffMs/3600000) * 100)/100;
    record.totalHours = hours;
    await record.save();
    res.json(record);
  }catch(err){
    console.error(err); res.status(500).send('Server error');
  }
});

// My history
router.get('/my-history', authMiddleware, async (req,res)=>{
  try{
    const userId = req.user.id;
    const records = await Attendance.find({ userId }).sort({ date: -1 }).limit(365);
    res.json(records);
  }catch(err){
    console.error(err); res.status(500).send('Server error');
  }
});

// My summary (simple)
router.get('/my-summary', authMiddleware, async (req,res)=>{
  try{
    const userId = req.user.id;
    const records = await Attendance.find({ userId });
    const summary = { present:0, absent:0, late:0, 'half-day':0, totalHours:0 };
    records.forEach(r=>{
      summary[r.status] = (summary[r.status] || 0) + 1;
      summary.totalHours += (r.totalHours || 0);
    });
    res.json(summary);
  }catch(err){
    console.error(err); res.status(500).send('Server error');
  }
});

// Manager: all
router.get('/all', authMiddleware, async (req,res)=>{
  try{
    const user = await User.findById(req.user.id);
    if(user.role !== 'manager') return res.status(403).json({ msg: 'Unauthorized' });
    const records = await Attendance.find().populate('userId','name email employeeId department').sort({ date: -1 }).limit(1000);
    res.json(records);
  }catch(err){ console.error(err); res.status(500).send('Server error'); }
});

module.exports = router;
