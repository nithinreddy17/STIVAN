import { API_ENDPOINTS as routes } from './config/api';

test('chat and history use the configured backend aliases', () => {
  expect(routes.CHAT.SEND).toBe(routes.chat);
  expect(routes.CHAT.HISTORY).toBe(routes.chatHistory);
  expect(routes.CHAT.CLEAR).toBe(routes.chatClear);
  expect(routes.CHAT.HISTORY.endsWith('/api/chat/history')).toBe(true);
});
