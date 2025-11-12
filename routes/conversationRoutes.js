const express = require("express");
const router = express.Router();
const {
  createConversation,
  getUserConversations,
  sendMessage,
  getMessages,
} = require("../controllers/conversationController");
const { protect } = require("../middlewares/authMiddleware");

// 👉 Conversation endpoints
router.post("/", protect, createConversation); // create new conversation
router.get("/user/:userId", protect, getUserConversations); // get all conversations for a user

// 👉 Message endpoints
router.post("/message", protect, sendMessage); // send message (Employer only)
router.get("/:conversationId/messages", protect, getMessages); // get messages in a conversation

module.exports = router;

