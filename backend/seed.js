/*
Seed script to create sample users and attendance.
Run: node seed.js (after npm install)
*/
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
const User = require('./models/User');
const Attendance = require('./models/Attendance');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_db';

async function seed(){
  await mongoose.connect(MONGO_URI);
  console.log('Connected');
  await User.deleteMany({});
  await Attendance.deleteMany({});
  const u1 = new User({ name: 'Alice Employee', email: 'alice@example.com', password: 'password123', role: 'employee', employeeId: 'EMP001', department: 'Engineering' });
  const u2 = new User({ name: 'Bob Employee', email: 'bob@example.com', password: 'password123', role: 'employee', employeeId: 'EMP002', department: 'Sales' });
  const m = new User({ name: 'Carol Manager', email: 'carol@example.com', password: 'password123', role: 'manager', employeeId: 'MGR001', department: 'HR' });
  await u1.save(); await u2.save(); await m.save();
  const today = new Date().toISOString().slice(0,10);
  const a1 = new Attendance({ userId: u1._id, date: today, checkInTime: new Date().toISOString(), totalHours: 0 });
  await a1.save();
  console.log('Seed complete');
  process.exit(0);
}

seed().catch(err=>{ console.error(err); process.exit(1); });
