from langchain_core.messages import SystemMessage, HumanMessage
from .state import AgentState
from ..config import settings

SUPERVISOR_PROMPT = """You are the Sahulat AI orchestrator. Decide which specialist handles the user request.
Available specialists:
- home_services: plumbing, electrical, cleaning, home repairs, booking home service providers.
- health: doctor appointments, clinics, specialties.
- policy_support: refunds, cancellations, pricing, payments, complaints, support tickets.

Return ONLY a JSON object: {"next": "home_services" | "health" | "policy_support" | "FINISH", "intent": "...", "entities": {...}}
If the request has multiple tasks, set "next" to the first and include remaining tasks in "pending".
Do not answer the user directly."""

async def supervisor_node(state: AgentState):
    from langchain_openai import ChatOpenAI
    llm = ChatOpenAI(model=settings.LLM_MODEL, temperature=0, api_key=settings.OPENAI_API_KEY)
    messages = [SystemMessage(content=SUPERVISOR_PROMPT)] + list(state["messages"])
    resp = await llm.ainvoke(messages)
    decision = resp.content.strip()

    import json
    try:
        parsed = json.loads(decision)
        next_agent = parsed["next"]
    except Exception:
        next_agent = "FINISH"

    return {
        "current_agent": next_agent,
        "intent": parsed.get("intent"),
        "extracted_entities": parsed.get("entities", {}),
        "next": next_agent,
    }