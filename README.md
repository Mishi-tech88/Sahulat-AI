# Sahulat AI

Household super app with multi-agent AI concierge.

## Quick Start
1. `cp .env.example .env` and set `OPENAI_API_KEY`.
2. Place dataset files in `data/raw/`.
3. `cd backend && pip install -r requirements.txt`
4. `python -m app.data.inspect_dataset`
5. `python -m app.data.clean_dataset`
6. `python -m app.data.import_dataset`
7. `alembic upgrade head`
8. `uvicorn app.main:app --reload`
9. `cd frontend && npm install && npm run dev`

## Docker
`docker compose up --build`

## Tests
`pytest tests/ -v`

## Evaluation
`python scripts/run_evaluation.py`