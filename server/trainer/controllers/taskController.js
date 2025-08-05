// Task controller layer - simple CRUD without business logic

const { Step } = require('../../commonServer/models/taskModel');
const ConversationFlow = require('../../commonServer/models/flowModel');

// Create new conversation
const createFlow = async (data) => ConversationFlow.create(data);

// Get conversation by ID
const getFlowById = async (id) => ConversationFlow.findById(id);

// Get all conversations
const getAllFlows = async () => ConversationFlow.find();

// Create step
const createStep = async (data) => Step.create(data);

// Get steps by conversation ID
const getStepsByFlowId = async (flowId) => Step.find({ conversationId: flowId });

module.exports = {
  createFlow,
  getFlowById,
  getAllFlows,
  createStep,
  getStepsByFlowId,
};
