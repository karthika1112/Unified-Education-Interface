import Announcement from '../models/Announcement.js';
import asyncHandler from 'express-async-handler';

// @desc    Create announcement
// @route   POST /api/announcements
// @access  Admin
export const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, content, targetAudience } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' });
  }

  const validAudiences = ['all', 'students', 'teachers'];
  if (targetAudience && !validAudiences.includes(targetAudience)) {
    return res.status(400).json({ message: 'Invalid target audience' });
  }

  const announcement = await Announcement.create({
    title,
    content,
    targetAudience: targetAudience || 'all',
    createdBy: req.user._id,
    publishedAt: new Date(),
  });

  const populated = await Announcement.findById(announcement._id).populate('createdBy', 'fullName email role');
  res.status(201).json(populated);
});

// @desc    Get all announcements with pagination and search
// @route   GET /api/announcements
// @access  Admin / Authenticated
export const getAnnouncements = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const search = req.query.search || '';

  const filter = {};
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await Announcement.countDocuments(filter);
  const announcements = await Announcement.find(filter)
    .populate('createdBy', 'fullName email role')
    .skip((page - 1) * limit)
    .limit(limit)
    .sort({ createdAt: -1 });

  res.json({ total, page, limit, announcements });
});

// @desc    Get announcement details
// @route   GET /api/announcements/:id
// @access  Admin / Authenticated
export const getAnnouncementById = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id).populate('createdBy', 'fullName email role');
  if (!announcement) {
    return res.status(404).json({ message: 'Announcement not found' });
  }
  res.json(announcement);
});

// @desc    Edit announcement
// @route   PATCH /api/announcements/:id
// @access  Admin
export const updateAnnouncement = asyncHandler(async (req, res) => {
  const { title, content, targetAudience } = req.body;
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) {
    return res.status(404).json({ message: 'Announcement not found' });
  }

  const validAudiences = ['all', 'students', 'teachers'];
  if (targetAudience && !validAudiences.includes(targetAudience)) {
    return res.status(400).json({ message: 'Invalid target audience' });
  }

  if (title) announcement.title = title;
  if (content) announcement.content = content;
  if (targetAudience) announcement.targetAudience = targetAudience;

  await announcement.save();
  const updated = await Announcement.findById(announcement._id).populate('createdBy', 'fullName email role');
  res.json(updated);
});

// @desc    Activate or deactivate announcement
// @route   PATCH /api/announcements/:id/status
// @access  Admin
export const setAnnouncementStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') {
    return res.status(400).json({ message: 'isActive boolean is required' });
  }

  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) {
    return res.status(404).json({ message: 'Announcement not found' });
  }

  announcement.isActive = isActive;
  await announcement.save();
  const updated = await Announcement.findById(announcement._id).populate('createdBy', 'fullName email role');
  res.json(updated);
});
