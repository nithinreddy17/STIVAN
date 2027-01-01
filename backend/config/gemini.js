const { GoogleGenerativeAI } = require('@google/generative-ai');

// Loading the offline evaluator must never require credentials.
module.exports = process.env.GEMINI_API_KEY?.trim()
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : { getGenerativeModel() { throw new Error('Gemini is disabled on this server.'); } };
