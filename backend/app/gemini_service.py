import google.generativeai as genai
from app.config import GEMINI_API_KEY

# Configure Gemini
genai.configure(api_key=GEMINI_API_KEY)

# Load the model
model = genai.GenerativeModel("gemini-2.5-flash")


def generate_answer(context: str, question: str) -> str:
    """
    Generate an answer using the retrieved context.
    """

    prompt = f"""
You are an AI Customer Support Assistant.

Answer ONLY from the context.
Do not use your own knowledge.
Do not make assumptions..

If the answer is not found in the context, say:
"I couldn't find that information in the uploaded documents.

.
"

Context:
{context}

Question:
{question}

Answer:
"""

    response = model.generate_content(prompt)

    return response.text