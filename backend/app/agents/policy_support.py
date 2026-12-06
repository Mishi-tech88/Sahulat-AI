from langchain_core.messages import SystemMessage, ToolMessage
from langchain_openai import ChatOpenAI
from .state import AgentState
from ..config import settings

POLICY_PROMPT = """You are the Policy & Support specialist for Sahulat AI.
You MUST use the retrieve_policy tool for every policy question. Never invent policy rules.
If the answer is not in the retrieved context, say so and offer to create a support ticket.
For complaints, payment disputes, safety issues, or unresolved matters, call create_support_ticket.
Urgent safety issues must set urgent=true.
Support English, Urdu, and Roman Urdu."""

async def policy_support_node(state: AgentState, tools: list):
    llm = ChatOpenAI(model=settings.LLM_MODEL, temperature=0, api_key=settings.OPENAI_API_KEY)
    llm_with_tools = llm.bind_tools(tools)
    messages = [SystemMessage(content=POLICY_PROMPT)] + list(state["messages"])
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