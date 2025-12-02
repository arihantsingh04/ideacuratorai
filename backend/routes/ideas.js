const router = require('express').Router();
const Idea = require('../models/Idea');
const User = require('../models/User'); // Required for notifications
const auth = require('../middleware/authMiddleware');

// Get Ideas (Public)
router.get('/', async (req, res) => {
  try {
    const { category, status, search, sort } = req.query;
    let query = {};
    
    if (category) query.category = category;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'votes') sortOption = { votes: -1 };

    const ideas = await Idea.find(query).sort(sortOption);
    res.json(ideas);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Submit Idea (Protected)
router.post('/', auth, async (req, res) => {
  const { title, description, category, tags } = req.body;
  
  const newIdea = new Idea({
    title,
    description,
    category,
    tags: tags ? tags.split(',').map(t => t.trim()) : [],
    createdBy: req.user._id // Critical for Profile & Notifications
  });

  try {
    const savedIdea = await newIdea.save();
    res.status(201).json(savedIdea);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ---------------------------------------------------------
// VOTE ROUTE (User ID Based + Notifications)
// ---------------------------------------------------------
router.post('/:id/vote', auth, async (req, res) => {
  const { voteType } = req.body; 
  const userId = req.user._id.toString(); // Ensure string comparison

  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea) return res.status(404).json({ message: 'Idea not found' });

    // CHECK: Check if THIS specific user is already in the voters list
    if (idea.voters.includes(userId)) {
      return res.status(400).json({ message: 'You have already voted on this project.' });
    }

    // Apply Vote
    idea.votes += (voteType === 'up' ? 1 : -1);
    idea.voters.push(userId); // Add user to this specific idea's list
    await idea.save();

    // NOTIFICATION: Notify creator (if it's not the voter themselves)
    if (idea.createdBy && idea.createdBy.toString() !== userId) {
      await User.findByIdAndUpdate(idea.createdBy, {
        $push: {
          notifications: {
            message: `Someone voted on your idea: "${idea.title}"`,
            link: `/profile/${idea.createdBy}`, 
            read: false,
            createdAt: new Date()
          }
        }
      });
    }

    res.json(idea);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------------------------------------------------------
// COMMENT ROUTE (Notifications)
// ---------------------------------------------------------
router.post('/:id/comments', auth, async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea) return res.status(404).json({ message: 'Idea not found' });

    const comment = {
      author: req.user.name || "Anonymous",
      body: req.body.body,
      createdAt: new Date()
    };
    
    idea.comments.push(comment);
    await idea.save();

    // NOTIFICATION: Notify creator
    if (idea.createdBy && idea.createdBy.toString() !== req.user._id) {
      await User.findByIdAndUpdate(idea.createdBy, {
        $push: {
          notifications: {
            message: `${req.user.name} commented on: "${idea.title}"`,
            link: `/profile/${idea.createdBy}`,
            read: false,
            createdAt: new Date()
          }
        }
      });
    }

    res.json(idea);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- ADMIN ROUTES ---

router.patch('/:id/status', auth, async (req, res) => {
  try {
    const idea = await Idea.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(idea);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Idea.findByIdAndDelete(req.params.id);
    res.json({ message: 'Idea deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:ideaId/comments/:commentId', auth, async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.ideaId);
    idea.comments = idea.comments.filter(c => c._id.toString() !== req.params.commentId);
    await idea.save();
    res.json(idea);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;