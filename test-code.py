import os

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

client = OpenAI(
    api_key=os.environ["SUBQ_API_KEY"],
    base_url="https://api.subq.ai/v1",
)

response = client.responses.create(
    model="subq-savant-1.4",
    input="Explain a force majeure clause in one sentence.",
    max_output_tokens=850,
    tools=[
        {
            "type": "web_search_preview"
        }
    ],
)

print(response.output_text)