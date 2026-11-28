from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.services.document_service import extract_text
from app.services.ai_service import generate_text
from app.database.connection import get_db
from app.models import User, Summary
from app.security import get_current_user


router = APIRouter(prefix="/api/documents", tags=["Documents"])


@router.post("/extract")
async def extract_documents(
    files: list[UploadFile] = File(...)
):
    if not files:
        raise HTTPException(
            status_code=400,
            detail="Vui lòng tải lên ít nhất một tài liệu."
        )

    if len(files) > 10:
        raise HTTPException(
            status_code=400,
            detail="Chỉ được tải tối đa 10 tài liệu."
        )

    results = []
    total_characters = 0

    for file in files:
        filename = file.filename or "unknown"

        try:
            content = await file.read()

            if len(content) > 20 * 1024 * 1024:
                raise ValueError("File vượt quá dung lượng 20MB.")

            text = extract_text(filename, content)

            if not text.strip():
                raise ValueError("Không tìm thấy nội dung văn bản trong file.")

            results.append({
                "filename": filename,
                "content": text,
                "characters": len(text)
            })

            total_characters += len(text)

        except Exception as error:
            raise HTTPException(
                status_code=400,
                detail=f"Lỗi khi đọc {filename}: {str(error)}"
            )

    combined_text = "\n\n".join(
        f"TÀI LIỆU: {item['filename']}\n{item['content']}"
        for item in results
    )

    return {
        "message": "Đọc tài liệu thành công!",
        "total_files": len(results),
        "total_characters": total_characters,
        "documents": results,
        "combined_text": combined_text
    }


class SummaryRequest(BaseModel):
    text: str
    length: str = "medium"
    title: str = "Tóm tắt tài liệu"
    file_names: list[str] = []


@router.post("/summary")
async def summarize_document(
    request: SummaryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not request.text.strip():
        raise HTTPException(
            status_code=400,
            detail="Nội dung tài liệu không được để trống."
        )

    length_options = {
        "short": "Tóm tắt ngắn gọn, chỉ giữ lại những ý chính.",
        "medium": "Tóm tắt vừa phải, giữ các ý chính và luận điểm quan trọng.",
        "long": "Tóm tắt chi tiết, giữ gần như đầy đủ các nội dung quan trọng."
    }

    if request.length not in length_options:
        raise HTTPException(
            status_code=400,
            detail="Độ dài tóm tắt không hợp lệ."
        )

    prompt = f"""
Bạn là trợ lý học tập StudyAI, chuyên hỗ trợ sinh viên tóm tắt tài liệu để học tập và ôn thi.

NHIỆM VỤ:
Tóm tắt tài liệu được cung cấp bằng tiếng Việt. 
Mục tiêu là rút gọn nội dung nhưng phải bảo toàn kiến thức quan trọng.

YÊU CẦU BẮT BUỘC:

1. Đọc và hiểu toàn bộ nội dung trước khi tóm tắt.
2. Giữ lại các khái niệm, định nghĩa, luận điểm và thông tin quan trọng.
3. Không bỏ qua các nội dung cần thiết như đặc điểm, vai trò, chức năng, nguyên lý, quy trình, ưu nhược điểm và ví dụ (nếu có).
4. Giữ nguyên ý nghĩa của kiến thức, chỉ viết lại ngắn gọn, dễ hiểu hơn.
5. Với các khái niệm chuyên ngành, phải giữ đúng thuật ngữ.
6. Không tự thêm kiến thức, ví dụ hoặc thông tin không xuất hiện trong tài liệu.
7. Không làm sai lệch số liệu, tên riêng, công thức hoặc nội dung chuyên môn.
8. Sắp xếp nội dung theo từng đề mục để sinh viên dễ học và ôn thi.

YÊU CẦU VỀ CÁCH TRÌNH BÀY:

9. Trình bày như một tài liệu học tập hoặc đề cương ôn thi, rõ ràng và dễ đọc.
10. Sử dụng tiêu đề đánh số theo cấu trúc: 1., 1.1., 1.2. để phân chia nội dung.
11. Ưu tiên trình bày bằng đoạn văn ngắn và dấu gạch đầu dòng (-).
12. Không sử dụng các ký hiệu trang trí hoặc phân cách như ***, |||, >>>, ===.
13. Không sử dụng đường kẻ ngang để ngăn cách các phần.
14. Không lạm dụng Markdown, dấu in đậm, in nghiêng hoặc các ký hiệu đặc biệt.
15. Không biến nội dung thành những dòng ký hiệu rời rạc hoặc bảng biểu không cần thiết.
16. Mỗi ý cần được diễn đạt thành câu hoàn chỉnh, ngắn gọn, dễ hiểu.
17. Giữ nguyên công thức toán học, ký hiệu khoa học và thuật ngữ chuyên ngành khi cần thiết.
18. Chỉ sử dụng bảng khi thực sự cần so sánh nhiều nội dung; không tạo bảng chỉ để trang trí.

MỤC TIÊU CUỐI CÙNG:

Tạo ra một bản tóm tắt ngắn gọn hơn tài liệu gốc nhưng vẫn đầy đủ kiến thức quan trọng. Sinh viên có thể đọc, hiểu, ghi nhớ và sử dụng trực tiếp để ôn tập hoặc chuẩn bị cho kỳ thi.

ĐỘ DÀI TÓM TẮT:
{length_options[request.length]}

LƯU Ý:
- Không được tóm tắt bằng cách chỉ liệt kê vài ý chung chung.
- Ưu tiên giữ kiến thức quan trọng hơn việc tạo ra bản tóm tắt quá ngắn.
- Nếu tài liệu có nhiều phần, phải tóm tắt đầy đủ các phần quan trọng.
- Nếu nội dung không rõ hoặc thiếu thông tin, không được tự suy đoán.

TÀI LIỆU GỐC:
{request.text}
"""

    try:
        # Gọi AI tạo bản tóm tắt
        summary_content = generate_text(prompt)

        # Lưu bản tóm tắt vào PostgreSQL
        new_summary = Summary(
            user_id=current_user.id,
            title=request.title,
            file_names=request.file_names,
            summary_content=summary_content,
            summary_length=request.length
        )

        db.add(new_summary)
        db.commit()
        db.refresh(new_summary)

        return {
            "message": "Tóm tắt thành công!",
            "summary": summary_content,
            "length": request.length,
            "document_id": None,
            "summary_id": new_summary.id
        }

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Lỗi khi tóm tắt tài liệu: {str(error)}"
        )



# ==========================
# LỊCH SỬ TÓM TẮT
# ==========================

@router.get("/history")
def get_summary_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    summaries = (
        db.query(Summary)
        .filter(Summary.user_id == current_user.id)
        .order_by(Summary.created_at.desc())
        .all()
    )

    return {
        "total": len(summaries),
        "summaries": [
            {
                "id": item.id,
                "title": item.title,
                "file_names": item.file_names,
                "summary_length": item.summary_length,
                "created_at": item.created_at
            }
            for item in summaries
        ]
    }


@router.get("/history/{summary_id}")
def get_summary_detail(
    summary_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    summary = (
        db.query(Summary)
        .filter(
            Summary.id == summary_id,
            Summary.user_id == current_user.id
        )
        .first()
    )

    if not summary:
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy bản tóm tắt"
        )

    return {
        "id": summary.id,
        "title": summary.title,
        "file_names": summary.file_names,
        "summary_length": summary.summary_length,
        "summary": summary.summary_content,
        "created_at": summary.created_at
    }


@router.delete("/history/{summary_id}")
def delete_summary_history(
    summary_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    summary = (
        db.query(Summary)
        .filter(
            Summary.id == summary_id,
            Summary.user_id == current_user.id
        )
        .first()
    )

    if not summary:
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy bản tóm tắt"
        )

    db.delete(summary)
    db.commit()

    return {
        "message": "Đã xóa bản tóm tắt thành công"
    }