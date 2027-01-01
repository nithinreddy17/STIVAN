function signingSecret(env = process.env) {
  const key = env.JWT_SECRET;
  if (typeof key !== 'string' || key.trim().length < 32) {
    throw new Error('Set JWT_SECRET to at least 32 random characters.');
  }
  return key;
}
module.exports = signingSecret;
