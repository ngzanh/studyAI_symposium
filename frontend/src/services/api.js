
const API_URL = "http://127.0.0.1:8000";

// Lấy JWT đã lưu sau khi đăng nhập
function getToken() {
  return localStorage.getItem("studyai_access_token");
}

// Tạo header xác thực
function getAuthHeaders() {
  const token = getToken();

  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}

// =========================
// ĐĂNG KÝ TÀI KHOẢN
// =========================
export async function registerUser(username, email, password) {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username,
      email,
      password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const detail = data.detail;

    let errorMessage = "Không thể đăng ký tài khoản.";

    if (typeof detail === "string") {
      errorMessage = detail;
    } else if (Array.isArray(detail)) {
      errorMessage = detail.map((item) => {
        if (
          item.loc?.includes('password') &&
          item.type === 'string_too_short'
        ) {
          return 'Mật khẩu phải có ít nhất 8 ký tự.'
        }

        if (item.loc?.includes('email')) {
          return 'Email không hợp lệ.'
        }

        return item.msg || item.message || 'Dữ liệu không hợp lệ.'
      }).join(', ')
    } else if (detail && typeof detail === "object") {
      errorMessage = detail.message || JSON.stringify(detail);
    }

    throw new Error(errorMessage);
  }

  return data;
}

// =========================
// ĐĂNG NHẬP
// =========================
export async function loginUser(email, password) {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Đăng nhập thất bại.");
  }

  // Lưu JWT để sử dụng cho các API cần xác thực
  localStorage.setItem("studyai_access_token", data.access_token);

  return data;
}

// =========================
// ĐĂNG XUẤT
// =========================
export function logoutUser() {
  localStorage.removeItem("studyai_access_token");
}

// =========================
// KIỂM TRA TÀI KHOẢN
// =========================
export async function getCurrentUser() {
  const response = await fetch(`${API_URL}/api/auth/me`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Không thể xác thực tài khoản.");
  }

  return data;
}

// =========================
// ĐỌC TÀI LIỆU
// =========================
export async function extractDocuments(files) {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("files", file);
  });

  const response = await fetch(`${API_URL}/api/documents/extract`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Không thể đọc tài liệu.");
  }

  return data;
}

// =========================
// TÓM TẮT TÀI LIỆU
// =========================
export async function summarizeDocument(
  text,
  length = "medium",
  title = "Tóm tắt tài liệu",
  file_names = []
) {
  const response = await fetch(`${API_URL}/api/documents/summary`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({
      text,
      length,
      title,
      file_names,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Không thể tóm tắt tài liệu.");
  }

  return data;
}

// =========================
// TẠO CÂU HỎI TRẮC NGHIỆM
// =========================
export async function generateQuiz(
  text,
  number = 10,
  difficulty = "medium"
) {
  const response = await fetch(`${API_URL}/api/documents/quiz`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      number,
      difficulty,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Không thể tạo câu hỏi trắc nghiệm.");
  }

  return data;
}


// Lấy danh sách lịch sử tóm tắt
export async function getSummaryHistory() {
  const response = await fetch(
    `${API_URL}/api/documents/history`,
    {
      headers: getAuthHeaders(),
    }
  )

  if (!response.ok) {
    throw new Error("Không thể tải lịch sử tóm tắt")
  }

  return await response.json()
}

// Lấy nội dung chi tiết một bản tóm tắt
export async function getSummaryDetail(id) {
  const response = await fetch(
    `${API_URL}/api/documents/history/${id}`,
    {
      headers: getAuthHeaders(),
    }
  )

  if (!response.ok) {
    throw new Error("Không thể tải nội dung tóm tắt")
  }

  return await response.json()
}

// Xóa một bản tóm tắt
export async function deleteSummaryHistory(id) {
  const response = await fetch(
    `${API_URL}/api/documents/history/${id}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  )

  if (!response.ok) {
    throw new Error("Không thể xóa lịch sử")
  }

  return await response.json()
}
