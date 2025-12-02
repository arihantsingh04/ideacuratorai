const router = require('express').Router();
const User = require('../models/User');
const Idea = require('../models/Idea');
const auth = require('../middleware/authMiddleware'); // Import auth middleware

// Get All Users (Admin Only - for Analytics)
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied. Admin only." });
    }
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get User Profile (Public)
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    const ideas = await Idea.find({ createdBy: req.params.id }); 
    const reputation = ideas.reduce((acc, idea) => acc + idea.votes, 0);
    
    res.json({ user, ideas, reputation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;