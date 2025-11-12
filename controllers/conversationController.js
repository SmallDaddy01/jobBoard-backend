const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Job = require("../models/Job");

exports.createConversation = async (req, res) => {
  try {
    const { applicantId, employerId, jobId } = req.body;

    if (!applicantId || !employerId || !jobId) {
      return res.status(400).json({ 
        error: "Missing required fields: applicantId, employerId, jobId" 
      });
    }

    let conversation = await Conversation.findOne({
      job: jobId,
      applicant: applicantId,
      employer: employerId,
    });

    if (conversation) {
      return res.status(200).json(conversation);
    }

    conversation = new Conversation({
      applicant: applicantId,
      employer: employerId,
      job: jobId,
    });

    await conversation.save();

    res.status(201).json(conversation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get all conversations for a user
exports.getUserConversations = async (req, res) => {
  try {
    const userId = req.params.userId;

    // Find conversations where the user is either the applicant or the employer.
    const conversations = await Conversation.find({
      $or: [{ applicant: userId }, { employer: userId }],
    })
      .populate("applicant", "name email")
      .populate("employer", "name email")
      .populate("job", "title");

    res.json(conversations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { conversationId, text } = req.body;
    const senderId = req.user._id;

    // Find the conversation
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    // Check if the sender is a participant
    const isApplicant = conversation.applicant.equals(senderId);
    const isEmployer = conversation.employer.equals(senderId);

    if (!isApplicant && !isEmployer) {
      return res
        .status(403)
        .json({ error: "User is not a participant in this conversation" });
    }

    // Determine receiver automatically
    const receiverId = isApplicant
      ? conversation.employer
      : conversation.applicant;

    // Create and save new message
    const newMessage = new Message({
      conversationId,
      sender: senderId,
      receiver: receiverId,
      text,
    });

    await newMessage.save();

    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    // Verify conversation exists
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    // Get all messages for this conversation
    const messages = await Message.find({ conversationId })
      .populate("sender", "name email")
      .populate("receiver", "name email")
      .sort({ createdAt: 1 }); // oldest → newest

    res.status(200).json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

