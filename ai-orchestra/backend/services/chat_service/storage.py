import sqlite3
import json
from datetime import datetime
from pathlib import Path
from typing import Optional

# Database path in the same directory as the service
DB_PATH = Path(__file__).parent / "conversations.db"


def init_db():
	"""Initialize the database with required tables."""
	conn = sqlite3.connect(DB_PATH)
	cursor = conn.cursor()
	
	# Create conversations table
	cursor.execute("""
		CREATE TABLE IF NOT EXISTS conversations (
			id TEXT PRIMARY KEY,
			character TEXT NOT NULL,
			created_at TEXT NOT NULL,
			updated_at TEXT NOT NULL,
			title TEXT
		)
	""")
	
	# Create messages table
	cursor.execute("""
		CREATE TABLE IF NOT EXISTS messages (
			id TEXT PRIMARY KEY,
			conversation_id TEXT NOT NULL,
			role TEXT NOT NULL,
			content TEXT NOT NULL,
			created_at TEXT NOT NULL,
			FOREIGN KEY (conversation_id) REFERENCES conversations(id)
		)
	""")
	
	conn.commit()
	conn.close()


def create_conversation(conversation_id: str, character: str, title: Optional[str] = None) -> dict:
	"""Create a new conversation."""
	conn = sqlite3.connect(DB_PATH)
	cursor = conn.cursor()
	
	now = datetime.utcnow().isoformat()
	cursor.execute(
		"""INSERT INTO conversations (id, character, created_at, updated_at, title)
		   VALUES (?, ?, ?, ?, ?)""",
		(conversation_id, character, now, now, title)
	)
	
	conn.commit()
	conn.close()
	
	return {
		"id": conversation_id,
		"character": character,
		"created_at": now,
		"updated_at": now,
		"title": title,
		"messages": []
	}


def add_message(conversation_id: str, message_id: str, role: str, content: str) -> dict:
	"""Add a message to a conversation."""
	conn = sqlite3.connect(DB_PATH)
	cursor = conn.cursor()
	
	now = datetime.utcnow().isoformat()
	cursor.execute(
		"""INSERT INTO messages (id, conversation_id, role, content, created_at)
		   VALUES (?, ?, ?, ?, ?)""",
		(message_id, conversation_id, role, content, now)
	)
	
	# Update conversation's updated_at
	cursor.execute(
		"UPDATE conversations SET updated_at = ? WHERE id = ?",
		(now, conversation_id)
	)
	
	conn.commit()
	conn.close()
	
	return {
		"id": message_id,
		"role": role,
		"content": content,
		"created_at": now
	}


def get_conversation(conversation_id: str) -> Optional[dict]:
	"""Get a conversation with all its messages."""
	conn = sqlite3.connect(DB_PATH)
	cursor = conn.cursor()
	
	# Get conversation
	cursor.execute("SELECT id, character, created_at, updated_at, title FROM conversations WHERE id = ?", (conversation_id,))
	conv_row = cursor.fetchone()
	
	if not conv_row:
		conn.close()
		return None
	
	conv_id, character, created_at, updated_at, title = conv_row
	
	# Get messages
	cursor.execute(
		"SELECT id, role, content, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at ASC",
		(conversation_id,)
	)
	messages = [
		{
			"id": msg[0],
			"role": msg[1],
			"content": msg[2],
			"created_at": msg[3]
		}
		for msg in cursor.fetchall()
	]
	
	conn.close()
	
	return {
		"id": conv_id,
		"character": character,
		"created_at": created_at,
		"updated_at": updated_at,
		"title": title,
		"messages": messages
	}


def list_conversations(character: Optional[str] = None) -> list:
	"""List all conversations, optionally filtered by character."""
	conn = sqlite3.connect(DB_PATH)
	cursor = conn.cursor()
	
	if character:
		cursor.execute(
			"SELECT id, character, created_at, updated_at, title FROM conversations WHERE character = ? ORDER BY updated_at DESC",
			(character,)
		)
	else:
		cursor.execute("SELECT id, character, created_at, updated_at, title FROM conversations ORDER BY updated_at DESC")
	
	conversations = [
		{
			"id": row[0],
			"character": row[1],
			"created_at": row[2],
			"updated_at": row[3],
			"title": row[4]
		}
		for row in cursor.fetchall()
	]
	
	conn.close()
	return conversations


def update_conversation_title(conversation_id: str, title: str) -> bool:
	"""Update the title of a conversation."""
	conn = sqlite3.connect(DB_PATH)
	cursor = conn.cursor()
	
	cursor.execute(
		"UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?",
		(title, datetime.utcnow().isoformat(), conversation_id)
	)
	
	conn.commit()
	success = cursor.rowcount > 0
	conn.close()
	
	return success


def delete_conversation(conversation_id: str) -> bool:
	"""Delete a conversation and all its messages."""
	conn = sqlite3.connect(DB_PATH)
	cursor = conn.cursor()
	
	# Delete messages first
	cursor.execute("DELETE FROM messages WHERE conversation_id = ?", (conversation_id,))
	
	# Delete conversation
	cursor.execute("DELETE FROM conversations WHERE id = ?", (conversation_id,))
	
	conn.commit()
	success = cursor.rowcount > 0
	conn.close()
	
	return success
