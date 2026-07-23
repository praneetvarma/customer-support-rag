import os

from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_chroma import Chroma


class RAGEngine:
    def __init__(self):
        self.persist_directory = "chroma_db"

        self.embeddings = GoogleGenerativeAIEmbeddings(
            model="models/gemini-embedding-001",
            google_api_key=os.getenv("GEMINI_API_KEY"),
        )

        self.vector_store = None

    def process_pdf(self, pdf_path):
        loader = PyPDFLoader(pdf_path)
        documents = loader.load()

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
        )

        chunks = splitter.split_documents(documents)

        self.vector_store = Chroma.from_documents(
            documents=chunks,
            embedding=self.embeddings,
            persist_directory=self.persist_directory,
        )

        return len(chunks)

    def ask(self, question):
        if self.vector_store is None:
            self.vector_store = Chroma(
                persist_directory=self.persist_directory,
                embedding_function=self.embeddings,
            )

        retriever = self.vector_store.as_retriever(
            search_kwargs={"k": 3}
        )

        docs = retriever.invoke(question)

        context = "\n\n".join(
            doc.page_content for doc in docs
        )

        sources = []

        for doc in docs:
            sources.append(
                {
                    "page": doc.metadata.get("page"),
                    "source": os.path.basename(
                        doc.metadata.get("source", "")
                    ),
                }
            )

        return context, sources


rag_engine = RAGEngine()