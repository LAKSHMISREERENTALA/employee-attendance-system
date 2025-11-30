const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// Register
router.post('/register', async (req,res)=>{
  try{
    const { name, email, password, role, employeeId, department } = req.body;
    let user = await User.findOne({ email });
    if(user) return res.status(400).json({ msg: 'User exists' });
    user = new User({ name, email, password, role, employeeId, department });
    await user.save();
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  }catch(err){
    console.error(err); res.status(500).send('Server error');
  }
});

// Login
router.post('/login', async (req,res)=>{
  try{
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if(!user) return res.status(400).json({ msg: 'Invalid credentials' });
    const isMatch = await user.comparePassword(password);
    if(!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  }catch(err){
    console.error(err); res.status(500).send('Server error');
  }
});

// Get current user
const authMiddleware = (req,res,next)=>{
  const token = req.header('x-auth-token') || req.query.token;
  if(!token) return res.status(401).json({ msg: 'No token' });
  try{
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  }catch(err){
    res.status(401).json({ msg: 'Token invalid' });
  }
}

router.get('/me', authMiddleware, async (req,res)=>{
  const user = await User.findById(req.user.id).select('-password');
  res.json(user);
});

module.exports = router;
module.exports.authMiddleware = authMiddleware;
