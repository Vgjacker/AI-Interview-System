import requests
import re

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.2:latest"


def evaluate_answer(question, answer):

    prompt = f"""
You are an expert technical interviewer.

Interview Question:
{question}

Candidate Answer:
{answer}

TASK:
1. Check if answer is relevant to question
2. Check technical correctness
3. Check clarity and communication
4. Give short constructive feedback
5. Give score out of 10

IMPORTANT RULES:
- Reject irrelevant answers
- Reject wrong technical explanations
- Penalize incomplete answers
- DO NOT ask coding/programming questions
- Keep feedback short and professional

Response format EXACTLY:

Feedback: <feedback>

Score: <number only>
"""

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False
            },
            timeout=60,
        )
        response.raise_for_status()
    except requests.RequestException as error:
        print("OLLAMA ERROR:", error)
        return {
            "feedback": "The local AI model is not available. Please start Ollama and try again.",
            "score": "0",
        }

    data = response.json()

    ai_response = data.get("response", "")

    feedback_match = re.search(
        r"Feedback:\s*(.*)",
        ai_response,
        re.DOTALL
    )

    score_match = re.search(
        r"Score:\s*(\d+)",
        ai_response
    )

    feedback = "No feedback generated."

    if feedback_match:
        feedback = re.sub(
            r"\n\s*Score:\s*\d+.*$",
            "",
            feedback_match.group(1).strip(),
            flags=re.DOTALL,
        ).strip()

    score = (
        min(10, max(0, int(score_match.group(1))))
        if score_match
        else 0
    )

    return {
        "feedback": feedback,
        "score": str(score)
    }
