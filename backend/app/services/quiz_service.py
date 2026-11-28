# import json
# import re

# from app.services.ai_service import generate_text


# def generate_quiz(text: str, number: int = 10, difficulty: str = "medium"):
#     prompt = f"""
# Bạn là trợ lý học tập StudyAI, chuyên tạo câu hỏi trắc nghiệm
# để giúp sinh viên ôn tập kiến thức.

# NHIỆM VỤ:
# Đọc nội dung tài liệu và tạo {number} câu hỏi trắc nghiệm.

# ĐỘ KHÓ:
# {difficulty}

# YÊU CẦU:
# 1. Câu hỏi phải dựa hoàn toàn vào nội dung tài liệu.
# 2. Không tự thêm kiến thức bên ngoài.
# 3. Mỗi câu có đúng 4 lựa chọn A, B, C, D.
# 4. Chỉ có một đáp án đúng cho mỗi câu.
# 5. Các lựa chọn sai phải hợp lý, không quá dễ đoán.
# 6. Câu hỏi cần kiểm tra kiến thức quan trọng.
# 7. Không tạo câu hỏi trùng lặp.
# 8. Giải thích ngắn gọn vì sao đáp án đúng.

# YÊU CẦU ĐỐI VỚI PHẦN GIẢI THÍCH:
# 9. Giải thích trực tiếp kiến thức liên quan đến đáp án.
# 10. Viết tự nhiên, ngắn gọn, dễ hiểu như giáo viên đang giảng bài.
# 11. Không sử dụng các cách diễn đạt như:
#     "Tài liệu nêu rằng...", "Theo tài liệu...",
#     "Đoạn 1 cho biết...", "Tài liệu liệt kê..."
# 12. Nếu người học chọn sai, giải thích vì sao đáp án đúng là chính xác.
# 13. Không chỉ lặp lại nội dung của đáp án.

# QUY TẮC JSON BẮT BUỘC:
# 1. Chỉ trả về một đối tượng JSON hợp lệ, không thêm Markdown hoặc nội dung bên ngoài.
# 2. Tất cả giá trị trong options phải là chuỗi ký tự (string), kể cả đáp án dạng số.
# 3. Phải có dấu phẩy giữa các thuộc tính và giữa các phần tử.
# 4. Không được thiếu dấu phẩy, dấu ngoặc kép hoặc dấu ngoặc nhọn.
# 5. Không sử dụng dấu phẩy thừa trước dấu đóng ngoặc.
# 6. Giá trị answer chỉ được là "A", "B", "C" hoặc "D".
# 7. Kiểm tra tính hợp lệ của toàn bộ JSON trước khi trả kết quả.

# {{
#     "questions": [
#         {{
#             "question": "Nội dung câu hỏi",
#             "options": {{
#                 "A": "Đáp án A",
#                 "B": "Đáp án B",
#                 "C": "Đáp án C",
#                 "D": "Đáp án D"
#             }},
#             "answer": "A",
#             "explanation": "Giải thích đáp án"
#         }}
#     ]
# }}

# TÀI LIỆU:
# {text}
# """

#     result = generate_text(prompt)

#     print("\n========== AI QUIZ RESPONSE ==========")
#     print(result)
#     print("========== END RESPONSE =============\n")

#     # Tìm phần JSON trong câu trả lời của AI
#     match = re.search(r"\{[\s\S]*\}", result)

#     if not match:
#         raise ValueError("AI không trả về dữ liệu JSON hợp lệ.")

#     try:
#         data = json.loads(match.group(0))
#     except json.JSONDecodeError as error:
#         print("\n========== JSON PARSE ERROR ==========")
#         print(f"Lỗi tại dòng: {error.lineno}")
#         print(f"Cột: {error.colno}")
#         print("Nội dung xung quanh vị trí lỗi:")
#         print(repr(match.group(0)[max(0, error.pos - 150):error.pos + 150]))
#         print("========== END JSON ERROR ==========\n")
#         raise

#     questions = data.get("questions", [])

#     if len(questions) != number:
#         raise ValueError("AI trả về không đủ số lượng câu hỏi.")

#     for question in questions:
#         if not all(
#             key in question
#             for key in ["question", "options", "answer", "explanation"]
#         ):
#             raise ValueError("Cấu trúc câu hỏi không hợp lệ.")

#         if set(question["options"].keys()) != {"A", "B", "C", "D"}:
#             raise ValueError("Mỗi câu phải có đủ 4 lựa chọn.")

#         if question["answer"] not in ["A", "B", "C", "D"]:
#             raise ValueError("Đáp án đúng không hợp lệ.")

#     return questions


import json
import re

from app.services.ai_service import generate_text


def extract_json(response: str):
    """Lấy đối tượng JSON từ phản hồi của AI."""
    if not response:
        raise ValueError("AI không trả về nội dung.")

    match = re.search(r"\{[\s\S]*\}", response)

    if not match:
        raise ValueError("AI không trả về dữ liệu JSON hợp lệ.")

    return match.group(0)


def parse_quiz_json(response: str):
    """Đọc và kiểm tra cú pháp JSON."""
    json_text = extract_json(response)
    return json.loads(json_text)


def generate_quiz(text: str, number: int = 10, difficulty: str = "medium"):
    prompt = f"""
Bạn là trợ lý học tập StudyAI, chuyên tạo câu hỏi trắc nghiệm
để giúp sinh viên ôn tập kiến thức.

NHIỆM VỤ:
Đọc nội dung tài liệu và tạo {number} câu hỏi trắc nghiệm.

ĐỘ KHÓ:
{difficulty}

YÊU CẦU:
1. Câu hỏi phải dựa hoàn toàn vào nội dung tài liệu.
2. Không tự thêm kiến thức bên ngoài.
3. Mỗi câu có đúng 4 lựa chọn A, B, C, D.
4. Chỉ có một đáp án đúng cho mỗi câu.
5. Các lựa chọn sai phải hợp lý, không quá dễ đoán.
6. Câu hỏi cần kiểm tra kiến thức quan trọng.
7. Không tạo câu hỏi trùng lặp.
8. Giải thích ngắn gọn vì sao đáp án đúng.

YÊU CẦU ĐỐI VỚI PHẦN GIẢI THÍCH:
1. Giải thích trực tiếp kiến thức liên quan đến đáp án.
2. Viết tự nhiên, ngắn gọn, dễ hiểu như giáo viên đang giảng bài.
3. Không dùng cách diễn đạt như "Tài liệu nêu rằng",
   "Theo tài liệu", "Đoạn 1 cho biết".
4. Không nhắc đến tài liệu, đoạn văn hay nguồn trích dẫn.
5. Không chỉ lặp lại nội dung của đáp án.

QUY TẮC JSON BẮT BUỘC:
1. Chỉ trả về một đối tượng JSON hợp lệ.
2. Không thêm Markdown hoặc nội dung bên ngoài JSON.
3. Tất cả giá trị trong options phải là chuỗi ký tự.
4. Các thuộc tính và phần tử phải được ngăn cách bằng dấu phẩy.
5. Không thiếu dấu ngoặc kép hoặc dấu ngoặc nhọn.
6. Không sử dụng dấu phẩy thừa.
7. answer chỉ được là "A", "B", "C" hoặc "D".

CẤU TRÚC JSON:
{{
    "questions": [
        {{
            "question": "Nội dung câu hỏi",
            "options": {{
                "A": "Đáp án A",
                "B": "Đáp án B",
                "C": "Đáp án C",
                "D": "Đáp án D"
            }},
            "answer": "A",
            "explanation": "Giải thích đáp án"
        }}
    ]
}}

TÀI LIỆU:
{text}
"""

    result = generate_text(
        prompt,
        json_mode=True,
        max_tokens=number * 350 + 800,
        temperature=0.2
    )

    print("\n========== AI QUIZ RESPONSE ==========")
    print(result)
    print("========== END RESPONSE =============\n")

    # Đọc JSON từ phản hồi của AI
    try:
        data = parse_quiz_json(result)

    except (json.JSONDecodeError, ValueError) as error:
        print("JSON AI trả về không hợp lệ:", error)
        raise ValueError(
            f"AI trả về dữ liệu không hợp lệ. Vui lòng thử lại. Chi tiết: {error}"
        )

    # Kiểm tra cấu trúc dữ liệu
    if not isinstance(data, dict):
        raise ValueError("Dữ liệu AI trả về không phải đối tượng JSON.")

    questions = data.get("questions")

    if not isinstance(questions, list):
        raise ValueError("Không tìm thấy danh sách câu hỏi hợp lệ.")

    if len(questions) < number:
        raise ValueError(
            f"AI chỉ trả về {len(questions)}/{number} câu hỏi."
        )

    # Nếu AI tạo dư câu hỏi thì chỉ lấy đúng số lượng yêu cầu
    questions = questions[:number]

    for index, question in enumerate(questions, start=1):

        if not isinstance(question, dict):
            raise ValueError(f"Câu {index} không hợp lệ.")

        required_keys = [
            "question",
            "options",
            "answer",
            "explanation"
        ]

        if not all(key in question for key in required_keys):
            raise ValueError(
                f"Câu {index} thiếu thông tin bắt buộc."
            )

        options = question["options"]

        if not isinstance(options, dict):
            raise ValueError(
                f"Các lựa chọn của câu {index} không hợp lệ."
            )

        if set(options.keys()) != {"A", "B", "C", "D"}:
            raise ValueError(
                f"Câu {index} phải có đủ 4 lựa chọn A, B, C, D."
            )

        # Đảm bảo nội dung các đáp án luôn là chuỗi
        question["options"] = {
            key: str(value)
            for key, value in options.items()
        }

        if question["answer"] not in ["A", "B", "C", "D"]:
            raise ValueError(
                f"Đáp án đúng của câu {index} không hợp lệ."
            )

        if not isinstance(question["question"], str):
            raise ValueError(f"Nội dung câu {index} không hợp lệ.")

        if not isinstance(question["explanation"], str):
            raise ValueError(f"Giải thích câu {index} không hợp lệ.")

    return questions
