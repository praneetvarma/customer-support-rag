from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models import QuestionRequest
from app.rag import rag_engine
from app.gemini_service import generate_answer
import shutil
import os

router = APIRouter()

UPLOAD_FOLDER = "uploads"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed.")

    file_path = os.path.join(UPLOAD_FOLDER, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    chunks = rag_engine.process_pdf(file_path)

    return {
        "message": "PDF uploaded successfully",
        "chunks_created": chunks
    }


@router.post("/chat")
async def chat(request: QuestionRequest):

    context, sources = rag_engine.ask(request.question)
    print("=" * 50)
    print("QUESTION:", request.question)
    print("=" * 50)
    print("CONTEXT:")
    print(context)
    print("=" * 50)
    print("SOURCES:", sources)

    answer = generate_answer(
        context=context,
        question=request.question
    )

    return {
        "answer": answer,
        "sources": sources
    }