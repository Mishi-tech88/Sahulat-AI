import time, json
from .scenarios import SCENARIOS

async def run_evaluation(graph_factory, db):
    results = []
    for sc in SCENARIOS:
        start = time.perf_counter()
        try:
            graph = graph_factory()
            state = {"messages": [("human", sc["input"])], "user_id": "eval-user", "user_role": "customer"}
            out = await graph.ainvoke(state)
            observed = out.get("final_response") or str(out["messages"][-1].content)[:200]
            passed = sc["expected"].lower()[:20] in observed.lower() or "confirmation" in observed.lower()
        except Exception as e:
            observed = f"ERROR: {e}"
            passed = False
        latency = (time.perf_counter() - start) * 1000
        results.append({"scenario": sc["id"], "input": sc["input"], "observed": observed, "pass": passed, "latency_ms": round(latency, 1)})
    return {"pass_rate": sum(r["pass"] for r in results) / len(results) * 100, "results": results}