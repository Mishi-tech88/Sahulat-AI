from typing import TypedDict, Annotated, Sequence, Literal
from langchain_core.messages import BaseMessage
import operator

class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], operator.add]
    user_id: str
    user_role: str
    language: str  # en, ur, roman_ur
    intent: str | None
    sub_tasks: list[str]
    current_agent: str
    extracted_entities: dict
    pending_booking: dict | None
    pending_payment: dict | None
    tool_results: list[dict]
    guardrail_flags: list[str]
    final_response: str | None