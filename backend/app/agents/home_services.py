from langchain_core.messages import SystemMessage, ToolMessage
from langchain_openai import ChatOpenAI
from .state import AgentState
from ..config import settings

HOME_PROMPT = """You are the Home Services specialist for Sahulat AI.
Use tools to search providers, check availability, and create bookings.
NEVER create a booking without explicit user confirmation in the conversation.
If the user has not confirmed, present options and ask for confirmation.
Support English, Urdu, and Roman Urdu."""

async def home_services_node(state: AgentState, tools: list):
    llm = ChatOpenAI(model=settings.LLM_MODEL, temperature=0, api_key=settings.OPENAI_API_KEY)
    llm_with_tools = llm.bind_tools(tools)
    messages = [SystemMessage(content=HOME_PROMPT)] + list(state["messages"])
    response = await llm_with_tools.ainvoke(messages)

    tool_results = []
    if response.tool_calls:
        for call in response.tool_calls:
            tool_fn = next(t for t in tools if t.name == call["name"])
            result = await tool_fn.ainvoke(call["args"])
            tool_results.append({"tool": call["name"], "result": result})
            messages.append(ToolMessage(content=str(result), tool_call_id=call["id"]))
        # Second LLM call to summarize tool results
        final = await llm_with_tools.ainvoke(messages)
        return {"messages": [final], "tool_results": tool_results, "next": "FINISH"}

    return {"messages": [response], "next": "FINISH"}