from langchain_openai import ChatOpenAI
from ..config import settings

RAG_PROMPT = """Answer ONLY using the retrieved policy context below. If the answer is not in the context, say: "I could not find this in the Sahulat policy. I can create a support ticket."
Always cite the section heading.

Context:
{context}

Question: {question}"""

async def answer_policy(query: str, context_chunks: list[dict]):
    context = "\n\n---\n\n".join([c["chunk"] for c in context_chunks])
    llm = ChatOpenAI(model=settings.LLM_MODEL, temperature=0, api_key=settings.OPENAI_API_KEY)
    resp = await llm.ainvoke(RAG_PROMPT.format(context=context, question=query))
    return {"answer": resp.content, "sources": context_chunks}