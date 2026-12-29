import mongoose from 'mongoose';
import Event from '../models/Event.js';
import EventRegistration from '../models/EventRegistration.js';
import MentorshipRequest from '../models/MentorshipRequest.js';
import User from '../models/User.js';

// Register logged-in user for an event
export async function registerForEvent(req, res, next) {
  try {
    const eventId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ success: false, message: 'Invalid event ID.' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    if (event.registrationDeadline && new Date() > new Date(event.registrationDeadline)) {
      return res.status(400).json({
        success: false,
        message: 'Registration deadline has passed for this event.',
      });
    }

    const registration = await EventRegistration.create({
      user: req.user._id,
      event: eventId,
    });

    res.status(201).json({
      success: true,
      message: `Successfully registered for "${event.title}".`,
      data: registration,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You are already registered for this event.',
      });
    }
    next(err);
  }
}

// Get current user's registered events
export async function getMyRegistrations(req, res, next) {
  try {
    const registrations = await EventRegistration.find({ user: req.user._id })
      .populate('event')
      .sort({ registrationDate: -1 })
      .lean();

    res.json({
      success: true,
      data: registrations,
    });
  } catch (err) {
    next(err);
  }
}

// Public: list verified alumni who opted in to be mentors (no email/password exposed)
export async function getMentors(req, res, next) {
  try {
    const mentors = await User.find({
      role: 'alumni',
      isMentor: true,
      $or: [
        { accountStatus: 'Verified' },
        { accountStatus: { $exists: false }, isVerified: true },
      ],
    })
      .select('name profileImage department graduationYear location occupation company businessName designation linkedin bio')
      .sort({ graduationYear: -1, name: 1 })
      .lean();

    res.json({ success: true, data: mentors });
  } catch (err) {
    next(err);
  }
}

// Send mentorship request (students only)
export async function createMentorshipRequest(req, res, next) {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Only student accounts can send mentorship requests.',
      });
    }

    const { alumniId, message } = req.body;
    const mentor = await User.findOne({
      _id: alumniId,
      role: 'alumni',
      isMentor: true,
      $or: [
        { accountStatus: 'Verified' },
        { accountStatus: { $exists: false }, isVerified: true },
      ],
    });

    if (!mentor) {
      return res.status(404).json({
        success: false,
        message: 'Selected mentor is not available.',
      });
    }

    const request = await MentorshipRequest.create({
      student: req.user._id,
      alumni: alumniId,
      message,
    });

    res.status(201).json({
      success: true,
      message: 'Mentorship request sent!',
      data: request,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already sent a mentorship request to this mentor.',
      });
    }
    next(err);
  }
}

// Get mentorship requests for logged-in user
export async function getMentorshipRequests(req, res, next) {
  try {
    const filter =
      req.user.role === 'alumni' ? { alumni: req.user._id } : { student: req.user._id };

    const requests = await MentorshipRequest.find(filter)
      .populate('student', 'name department currentCourse currentYear')
      .populate('alumni', 'name department graduationYear company designation')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: requests });
  } catch (err) {
    next(err);
  }
}

// Accept or reject an incoming mentorship request (mentor alumni only)
export async function updateMentorshipRequest(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid request ID.' });
    }

    const request = await MentorshipRequest.findById(id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Mentorship request not found.' });
    }

    if (String(request.alumni) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You can only respond to requests sent to you.',
      });
    }

    request.status = req.body.status;
    await request.save();

    res.json({
      success: true,
      message: `Mentorship request ${req.body.status}.`,
      data: request,
    });
  } catch (err) {
    next(err);
  }
}
