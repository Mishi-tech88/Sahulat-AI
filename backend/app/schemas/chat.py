from pydantic import BaseModel

class ChatRequest(BaseModel):
    message: str
    conversation_id: str | None = None
    language: str | None = None

class ChatResponse(BaseModel):
    conversation_id: str
    response: str
    agent_used: str
    tool_results: list[dict] = []
    pending_confirmation: dict | None = None