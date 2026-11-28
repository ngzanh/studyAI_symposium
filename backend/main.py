from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from app.routes.document import router as document_router
from app.routes.quiz import router as quiz_router
from app.routes.auth import router as auth_router

app = FastAPI(
    title="StudyAI API",
    description="Backend hỗ trợ tóm tắt tài liệu và tạo câu hỏi trắc nghiệm",
    version="1.0.0"
)
app.include_router(document_router)
app.include_router(quiz_router)
app.include_router(auth_router)

def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema

    openapi_schema = get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        routes=app.routes,
        openapi_version="3.0.3"
    )

    schema = openapi_schema["components"]["schemas"][
        "Body_extract_documents_api_documents_extract_post"
    ]

    schema["properties"]["files"]["items"]["format"] = "binary"
    schema["properties"]["files"]["items"].pop("contentMediaType", None)

    app.openapi_schema = openapi_schema
    return app.openapi_schema


app.openapi = custom_openapi

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "StudyAI Backend is running!",
        "status": "success"
    }

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "StudyAI"
    }