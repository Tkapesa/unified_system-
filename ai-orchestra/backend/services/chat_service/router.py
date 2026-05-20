from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import uuid

from logic import generate_chat
from storage import (
	init_db, create_conversation, add_message, get_conversation,
	list_conversations, update_conversation_title, delete_conversation
)

router = APIRouter()

# Initialize database on startup
init_db()


class ChatRequest(BaseModel):
	character: str
	message: str


class ChatResponse(BaseModel):
	response: str


class ConversationRequest(BaseModel):
	character: str
	title: Optional[str] = None


class ConversationMessage(BaseModel):
	id: str
	role: str
	content: str
	created_at: str


class Conversation(BaseModel):
	id: str
	character: str
	created_at: str
	updated_at: str
	title: Optional[str]
	messages: list[ConversationMessage]


class ConversationSummary(BaseModel):
	id: str
	character: str
	created_at: str
	updated_at: str
	title: Optional[str]


@router.get("/health") 
def health() -> dict:
	return {
		"status": "ok",
		"service": "chat_service",
	}


@router.post("/chat", response_model=ChatResponse)
def chat(payload: ChatRequest) -> ChatResponse:
	response = generate_chat(payload.character, payload.message)
	return ChatResponse(response=response)


@router.post("/conversations", response_model=Conversation)
def create_new_conversation(payload: ConversationRequest) -> Conversation:
	"""Create a new conversation."""
	conversation_id = str(uuid.uuid4())
	create_conversation(conversation_id, payload.character, payload.title)
	return get_conversation(conversation_id)


@router.get("/conversations/{conversation_id}", response_model=Conversation)
def get_conv(conversation_id: str) -> Conversation:
	"""Get a specific conversation with all its messages."""
	conv = get_conversation(conversation_id)
	if not conv:
		return {"error": "Conversation not found"}
	return conv


@router.get("/conversations", response_model=list[ConversationSummary])
def list_convs(character: Optional[str] = None) -> list[ConversationSummary]:
	"""List all conversations, optionally filtered by character."""
	return list_conversations(character)


@router.post("/conversations/{conversation_id}/messages", response_model=Conversation)
def add_conv_message(conversation_id: str, payload: ChatRequest) -> Conversation:
	"""Add a user message and get an AI response."""
	# Get current conversation to build history
	conv = get_conversation(conversation_id)
	if not conv:
		return {"error": "Conversation not found"}
	
	# Add user message
	user_message_id = str(uuid.uuid4())
	add_message(conversation_id, user_message_id, "user", payload.message)
	
	# Generate AI response with conversation history
	response = generate_chat(payload.character, payload.message, conv["messages"])
	
	# Add AI message
	ai_message_id = str(uuid.uuid4())
	add_message(conversation_id, ai_message_id, "assistant", response)
	
	# Return updated conversation
	return get_conversation(conversation_id)


@router.put("/conversations/{conversation_id}", response_model=Conversation)
def update_conv_title(conversation_id: str, title: str) -> Conversation:
	"""Update conversation title."""
	update_conversation_title(conversation_id, title)
	return get_conversation(conversation_id)


@router.delete("/conversations/{conversation_id}")
def delete_conv(conversation_id: str) -> dict:
	"""Delete a conversation."""
	success = delete_conversation(conversation_id)
	return {"success": success, "message": "Conversation deleted" if success else "Conversation not found"}
