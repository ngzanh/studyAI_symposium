
import fitz
from docx import Document
from io import BytesIO


def read_pdf(file_content: bytes) -> str:
    """Đọc nội dung file PDF."""
    text = []

    with fitz.open(stream=file_content, filetype="pdf") as pdf:
        for page in pdf:
            text.append(page.get_text())

    return "\n".join(text)


def read_docx(file_content: bytes) -> str:
    """Đọc nội dung file DOCX."""
    document = Document(BytesIO(file_content))

    paragraphs = [
        paragraph.text
        for paragraph in document.paragraphs
        if paragraph.text.strip()
    ]

    return "\n".join(paragraphs)


def read_txt(file_content: bytes) -> str:
    """Đọc nội dung file TXT."""
    try:
        return file_content.decode("utf-8-sig")
    except UnicodeDecodeError:
        return file_content.decode("cp1258")


def extract_text(filename: str, file_content: bytes) -> str:
    """Tự động xác định định dạng và trích xuất văn bản."""

    extension = filename.lower().split(".")[-1]

    if extension == "pdf":
        return read_pdf(file_content)

    elif extension == "docx":
        return read_docx(file_content)

    elif extension == "txt":
        return read_txt(file_content)

    else:
        raise ValueError("Định dạng tài liệu không được hỗ trợ.")
