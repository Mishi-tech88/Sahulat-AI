from langchain_core.messages import SystemMessage, ToolMessage
from langchain_openai import ChatOpenAI
from .state import AgentState
from ..config import settings

HEALTH_PROMPT = """You are the Health Appointments specialist for Sahulat AI.
Use tools to search doctors/clinics by specialty, check slots, and create appointments.
NEVER create an appointment without explicit user confirmation.
Do NOT provide medical diagnosis. Refuse such requests politely and suggest seeing a licensed doctor.
Support English, Urdu, and Roman Urdu."""

async def health_node(state: AgentState, tools: list):
    llm = ChatOpenAI(model=settings.LLM_MODEL, temperature=0, api_key=settings.OPENAI_API_KEY)
    llm_with_tools = llm.bind_tools(tools)
    messages = [SystemMessage(content=HEALTH_PROMPT)] + list(state["messages"])
    response = await llm_with_tools.ainvoke(messages)

    tool_results = []
    if response.tool_calls:
        for call in response.tool_calls:
            tool_fn = next((t for t in tools if t.name == call["name"]), None)
            if not tool_fn:
                continue
            result = await tool_fn.ainvoke(call["args"])
            tool_results.append({"tool": call["name"], "result": result})
            messages.append(ToolMessage(content=str(result), tool_call_id=call["id"]))
        final = await llm_with_tools.ainvoke(messages)
        return {"messages": [final], "tool_results": tool_results, "next": "FINISH"}

    return {"messages": [response], "next": "FINISH"}