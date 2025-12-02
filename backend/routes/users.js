const router = require('express').Router();
const User = require('../models/User');
const Idea = require('../models/Idea');

// Get User Profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password'); // Don't send password
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Find all ideas created by this user
    // Note: We need to make sure ideas were saved with a 'createdBy' field. 
    // If your earlier ideas didn't save this, this list might be empty, which is fine.
    const ideas = await Idea.find({ createdBy: req.params.id }); 
    
    // Calculate reputation (total votes received on all ideas)
    const reputation = ideas.reduce((acc, idea) => acc + idea.votes, 0);
    
    res.json({ user, ideas, reputation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;