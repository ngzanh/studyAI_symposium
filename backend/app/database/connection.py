import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, URL
from sqlalchemy.orm import sessionmaker, declarative_base

load_dotenv()

# Lấy thông tin PostgreSQL
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_NAME = os.getenv("DB_NAME", "studyai")
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")

# Kiểm tra cấu hình bắt buộc
if not DB_USER or not DB_PASSWORD:
    raise ValueError("Thiếu DB_USER hoặc DB_PASSWORD trong file .env")

# Tạo URL kết nối PostgreSQL
DATABASE_URL = URL.create(
    drivername="postgresql+psycopg",
    username=DB_USER,
    password=DB_PASSWORD,
    host=DB_HOST,
    port=int(DB_PORT),
    database=DB_NAME,
)

# Tạo engine
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

# Tạo session
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Khai báo Base
Base = declarative_base()

# Dependency kết nối database
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()