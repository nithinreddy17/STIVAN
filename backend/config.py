"""Compatibility settings for older Python tooling. Server.js uses MONGODB_URI."""
import os


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY")
    MONGO_URI = os.getenv("MONGODB_URI") or os.getenv("MONGO_URI")


MONGO_URI = Config.MONGO_URI
