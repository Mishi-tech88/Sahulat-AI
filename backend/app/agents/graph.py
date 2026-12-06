from langgraph.graph import StateGraph, END
from langgraph.types import Command
from .state import AgentState
from .supervisor import supervisor_node
from .home_services import home_services_node
from .health import health_node
from .policy_support import policy_support_node

def build_graph(tools_by_agent: dict):
    builder = StateGraph(AgentState)

    builder.add_node("supervisor", supervisor_node)
    builder.add_node("home_services", lambda s: home_services_node(s, tools_by_agent["home"]))
    builder.add_node("health", lambda s: health_node(s, tools_by_agent["health"]))
    builder.add_node("policy_support", lambda s: policy_support_node(s, tools_by_agent["policy"]))

    builder.set_entry_point("supervisor")

    # Supervisor returns Command(goto=..., update=...)
    builder.add_conditional_edges(
        "supervisor",
        lambda s: s.get("next", "FINISH"),
        {
            "home_services": "home_services",
            "health": "health",
            "policy_support": "policy_support",
            "FINISH": END,
        },
    )

    # All specialists return to supervisor
    builder.add_edge("home_services", "supervisor")
    builder.add_edge("health", "supervisor")
    builder.add_edge("policy_support", "supervisor")

    return builder.compile()