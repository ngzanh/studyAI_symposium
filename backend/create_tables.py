
from app.database.connection import Base, engine
from app import models

try:
    Base.metadata.create_all(bind=engine)
    print("Tạo bảng thành công!")

    print("Các bảng hiện có:")
    for table_name in Base.metadata.tables:
        print("-", table_name)

except Exception as error:
    print("Tạo bảng thất bại!")
    print(error)
