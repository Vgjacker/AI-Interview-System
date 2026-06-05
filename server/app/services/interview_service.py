import requests
import json
import re

OLLAMA_URL = "http://localhost:11434/api/generate"

MODEL_NAME = "llama3.2:latest"

DEFAULT_QUESTIONS = [
    "Tell me about a project where you used your listed skills.",
    "How do you approach debugging a production issue?",
    "Explain one technical concept from your resume in simple terms.",
    "How do you prioritize tasks when a deadline is close?",
    "Describe a time you learned a new technology quickly.",
]


def generate_questions(skills):

    prompt = f"""
      You are a professional AI interviewer.

      Candidate Skills:
      {skills}

      Generate exactly 10 interview questions.

      IMPORTANT RULES:
      - Ask only conceptual interview questions
      - Ask HR and technical theory questions
      - Ask project-based discussion questions
      - DO NOT ask coding questions
      - DO NOT ask DSA problems
      - DO NOT ask users to write code
      - DO NOT ask programming syntax questions
      - Questions should be answerable verbally

      Return ONLY valid JSON.

      Format:
      {{
        "questions": [
          "Question 1",
          "Question 2"
        ]
      }}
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
        return DEFAULT_QUESTIONS

    data = response.json()

    response_text = data.get("response", "")

    try:

        clean_text = response_text.strip()

        clean_text = clean_text.replace("```json", "")
        clean_text = clean_text.replace("```", "")

        json_match = re.search(r"\{.*\}", clean_text, re.DOTALL)
        if json_match:
            clean_text = json_match.group(0)

        parsed_data = json.loads(clean_text)

        questions = parsed_data.get("questions", [])

        return [question for question in questions if question][:10] or DEFAULT_QUESTIONS

    except Exception as e:

        print("ERROR:", e)

        return DEFAULT_QUESTIONS
