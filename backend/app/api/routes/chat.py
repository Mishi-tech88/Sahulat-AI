from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from langchain_core.messages import HumanMessage, AIMessage
from ...api.deps import get_current_user
from ...database import get_db
from ...agents.graph import build_graph
from ...agents.tools import make_tools
from ...models import Conversation, Message
from ...schemas.chat import ChatRequest, ChatResponse
import uuid

router = APIRouter()

@router.post("/", response_model=ChatResponse)
async def chat(
    req: ChatRequest,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Persist user message
    conv = await db.get(Conversation, req.conversation_id) if req.conversation_id else None
    if not conv:
        conv = Conversation(id=str(uuid.uuid4()), user_id=user.id)
        db.add(conv)
        await db.flush()

    db.add(Message(conversation_id=conv.id, role="user", content=req.message))
    await db.commit()

    # Build tools scoped to this user
    tools = make_tools(db, user.id)
    graph = build_graph({"home": tools, "health": tools, "policy": tools})

    state = {
        "messages": [HumanMessage(content=req.message)],
        "user_id": user.id,
        "user_role": user.role,
        "language": req.language or user.preferred_language,
        "intent": None,
        "sub_tasks": [],
        "current_agent": "supervisor",
        "extracted_entities": {},
        "pending_booking": None,
        "pending_payment": None,
        "tool_results": [],
        "guardrail_flags": [],
        "final_response": None,
    }

    result = await graph.ainvoke(state)

    # Extract assistant response
    last_ai = next((m for m in reversed(result["messages"]) if isinstance(m, AIMessage)), None)
    content = last_ai.content if last_ai else "I could not process that request."

    db.add(Message(conversation_id=conv.id, role="assistant", content=content))
    await db.commit()

    return ChatResponse(
        conversation_id=conv.id,
        response=content,
        agent_used=result.get("current_agent", "supervisor"),
        tool_results=result.get("tool_results", []),
        pending_confirmation=result.get("pending_booking"),
    )