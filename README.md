# studyAI_symposium# StudyAI – AI-Powered Learning Assistant

**StudyAI** là ứng dụng web hỗ trợ học tập, giúp người dùng ôn tập và củng cố kiến thức thông qua hai chức năng chính: **tóm tắt tài liệu bằng AI** và **tạo câu hỏi trắc nghiệm tự động** từ nội dung tài liệu được cung cấp.

## Giới thiệu

Trong quá trình học tập, người học thường phải tiếp cận với lượng lớn tài liệu, gây khó khăn trong việc tổng hợp kiến thức và ôn tập. StudyAI được xây dựng nhằm hỗ trợ giải quyết vấn đề này bằng cách ứng dụng trí tuệ nhân tạo (AI) và mô hình ngôn ngữ lớn (LLM).

Hệ thống cho phép người dùng tải tài liệu lên, tự động trích xuất nội dung và gửi đến mô hình AI để xử lý. Từ đó, người dùng có thể nhanh chóng nắm bắt các nội dung quan trọng và tự kiểm tra mức độ hiểu bài thông qua các câu hỏi trắc nghiệm.

## Chức năng chính

### 1. Tóm tắt tài liệu bằng AI
- Hỗ trợ tải lên nhiều tài liệu cùng lúc.
- Trích xuất nội dung từ các định dạng PDF, DOCX và TXT.
- Tự động tạo bản tóm tắt dựa trên nội dung tài liệu.
- Hỗ trợ lựa chọn độ dài bản tóm tắt.
- Hiển thị kết quả dưới dạng nội dung dễ đọc.
- Hỗ trợ xuất nội dung tóm tắt ra file Word.

### 2. Tạo câu hỏi trắc nghiệm
- Tự động tạo câu hỏi trắc nghiệm từ nội dung tài liệu.
- Cung cấp các phương án trả lời.
- Hiển thị đáp án đúng và giải thích.
- Hỗ trợ người dùng ôn tập và củng cố kiến thức.

### 3. Làm bài kiểm tra
- Cho phép người dùng trả lời các câu hỏi được tạo.
- Chấm điểm sau khi hoàn thành bài kiểm tra.
- Hiển thị kết quả và giải thích đáp án để người học tự đánh giá mức độ hiểu bài.

### 4. Quản lý tài khoản và lịch sử
- Đăng ký và đăng nhập tài khoản.
- Lưu trữ và xem lại lịch sử tóm tắt tài liệu.
- Hỗ trợ người dùng quản lý các nội dung đã thực hiện.

## Công nghệ sử dụng

| Công nghệ | Vai trò |
|---|---|
| ReactJS | Xây dựng giao diện người dùng |
| Vite | Công cụ phát triển và đóng gói Frontend |
| FastAPI | Xây dựng Backend và các API |
| Python | Xử lý dữ liệu và logic hệ thống |
| PostgreSQL | Lưu trữ dữ liệu |
| OpenRouter API | Kết nối và sử dụng mô hình AI |
| NVIDIA Nemotron 3 Ultra 550B-A55B | Mô hình ngôn ngữ lớn hỗ trợ xử lý nội dung |
| PyMuPDF | Trích xuất nội dung từ PDF |
| python-docx | Đọc và xử lý tài liệu DOCX |

## Quy trình hoạt động

1. **Tải tài liệu:** Người dùng tải lên một hoặc nhiều tài liệu có định dạng PDF, DOCX hoặc TXT.
2. **Trích xuất nội dung:** Backend sử dụng các thư viện phù hợp để đọc và trích xuất văn bản từ tài liệu.
3. **Xử lý bằng AI:** Nội dung được gửi đến mô hình ngôn ngữ lớn thông qua OpenRouter API cùng với các yêu cầu được thiết kế bằng Prompt Engineering.
4. **Tạo kết quả:** Hệ thống nhận kết quả từ mô hình AI và trả về Frontend thông qua FastAPI.
5. **Tương tác học tập:** Người dùng xem nội dung tóm tắt, làm bài trắc nghiệm và kiểm tra kết quả học tập.

## Kiến trúc hệ thống

StudyAI được xây dựng theo mô hình Client – Server:

- **Frontend:** ReactJS chịu trách nhiệm hiển thị giao diện và tiếp nhận thao tác của người dùng.
- **Backend:** FastAPI tiếp nhận yêu cầu, xử lý tài liệu và quản lý luồng dữ liệu.
- **Database:** PostgreSQL lưu trữ dữ liệu hệ thống.
- **AI Service:** OpenRouter API đóng vai trò kết nối Backend với mô hình ngôn ngữ lớn NVIDIA Nemotron.

## Định hướng phát triển

- Nghiên cứu kỹ thuật Chunking để hỗ trợ xử lý tài liệu có dung lượng lớn.
- Nâng cao độ chính xác của nội dung tóm tắt và câu hỏi trắc nghiệm.
- Phát triển chức năng theo dõi tiến độ và phân tích kết quả học tập.
- Tối ưu thời gian xử lý và chi phí sử dụng API.
- Mở rộng khả năng hỗ trợ các định dạng tài liệu khác.

## Mục tiêu dự án

StudyAI hướng đến việc xây dựng một công cụ hỗ trợ học tập ứng dụng trí tuệ nhân tạo, giúp người học tiết kiệm thời gian tổng hợp kiến thức, chủ động ôn tập và nâng cao hiệu quả học tập.

---

**Project:** StudyAI – Applying Artificial Intelligence to Support Learning Through Document Summarization and Multiple-Choice Question Generation.
