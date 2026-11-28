
import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY"),
    timeout=120.0
)

MODEL = os.getenv("OPENROUTER_MODEL", "openrouter/free")


def generate_text(
    prompt: str,
    json_mode: bool = False,
    max_tokens: int = 4096,
    temperature: float = 0.7
) -> str:

    request_params = {
        "model": MODEL,
        "messages": [
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": temperature,
        "max_tokens": max_tokens
    }

    if json_mode:
        request_params["response_format"] = {
            "type": "json_object"
        }

    response = client.chat.completions.create(**request_params)

    content = response.choices[0].message.content

    # Kiểm tra trạng thái hoàn thành của AI
    finish_reason = response.choices[0].finish_reason

    print("\n========== AI RESPONSE INFO ==========")
    print("Model:", MODEL)
    print("Finish reason:", finish_reason)
    print("Usage:", response.usage)
    print("======================================\n")

    if not content:
        raise ValueError("AI không trả về nội dung.")

    if finish_reason == "length":
        raise ValueError(
            "AI đã chạm giới hạn token đầu ra. "
            "Cần tăng max_tokens hoặc rút gọn nội dung."
        )

    return content
