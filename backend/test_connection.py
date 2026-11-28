
from sqlalchemy import text
from app.database.connection import engine

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT version()"))
        print("Kết nối PostgreSQL thành công!")
        print(result.scalar())

except Exception as error:
    print("Kết nối PostgreSQL thất bại!")
    print(error)
