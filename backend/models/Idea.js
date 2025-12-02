const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  author: { type: String, default: "Anonymous" },
  body: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const IdeaSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  tags: [String],
  votes: { type: Number, default: 0 },
  voters: [String], // Array of IPs to prevent double voting
  status: { 
    type: String, 
    enum: ['Submitted', 'In Review', 'Approved', 'Rejected'], 
    default: 'Submitted' 
  },
  comments: [CommentSchema],
  // This field is crucial for the Profile page to work:
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } 
}, { timestamps: true });

module.exports = mongoose.model('Idea', IdeaSchema);