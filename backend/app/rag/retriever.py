import re
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

POLICY_PATH = Path(__file__).resolve().parents[3] / "data" / "raw" / "sahulat_policies_faq.md"

class PolicyRetriever:
    def __init__(self):
        text = POLICY_PATH.read_text() if POLICY_PATH.exists() else ""
        # Split on markdown headings
        chunks = re.split(r"\n(?=#{1,3} )", text)
        self.chunks = [c.strip() for c in chunks if c.strip()]
        self.vectorizer = TfidfVectorizer(stop_words="english")
        self.matrix = self.vectorizer.fit_transform(self.chunks) if self.chunks else None

    async def search(self, query: str, top_k: int = 3):
        if not self.matrix:
            return {"error": "POLICY_FILE_NOT_FOUND", "results": []}
        q_vec = self.vectorizer.transform([query])
        scores = cosine_similarity(q_vec, self.matrix).flatten()
        idx = scores.argsort()[-top_k:][::-1]
        return {
            "results": [
                {"chunk": self.chunks[i][:500], "score": float(scores[i])}
                for i in idx if scores[i] > 0.05
            ]
        }

policy_retriever = PolicyRetriever()