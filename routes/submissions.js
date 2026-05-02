const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');

// SUBMIT
router.post('/:id/submissions', async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });

    if (new Date() > new Date(assignment.dueDate)) {
      return res.status(400).json({ error: 'Deadline passed, submission rejected' });
    }

    const { studentName, content } = req.body;
    if (!studentName || !content) {
      return res.status(400).json({ error: 'studentName and content are required' });
    }

    const existing = await Submission.findOne({
      assignment: assignment._id,
      studentName: studentName.trim(),
    });
    if (existing) {
      return res.status(400).json({ error: `${studentName} already submitted` });
    }

    const submission = new Submission({
      assignment: assignment._id,
      studentName,
      content,
    });
    await submission.save();
    res.status(201).json({ message: 'Submission received', submission });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET SUBMISSIONS
router.get('/:id/submissions', async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });
    const submissions = await Submission.find({ assignment: req.params.id });
    res.json({ assignment: assignment.title, submissionCount: submissions.length, submissions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;