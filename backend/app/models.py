
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    JSON,
    func
)
from sqlalchemy.orm import relationship

from app.database.connection import Base


# =========================
# Bảng người dùng
# =========================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    username = Column(String(100), unique=True, nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    # Một người dùng có nhiều bản tóm tắt
    summaries = relationship(
        "Summary",
        back_populates="user",
        cascade="all, delete-orphan"
    )


# =========================
# Bảng lịch sử tóm tắt
# =========================
class Summary(Base):
    __tablename__ = "summaries"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    title = Column(String(255), nullable=False)

    # Tên các file đã tải lên
    file_names = Column(JSON, nullable=True)

    # Nội dung tóm tắt
    summary_content = Column(Text, nullable=False)

    # Độ dài: short, medium, long
    summary_length = Column(String(20), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    # Liên kết với người dùng
    user = relationship(
        "User",
        back_populates="summaries"
    )
