# AI-Powered Document Intelligence System (DocIntel AI)

![DocIntel AI Banner](assets/banner.png)

<div align="center">

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org)

An intelligent, end-to-end Retrieval-Augmented Generation (RAG) system designed to ingest, process, and query documents of multiple formats. It extracts text from standard PDFs, scans layout-heavy or image-only documents using OCR, vectors the content, and powers a highly responsive, citation-rich chat interface for complex Q&A.

[Key Features](#-key-features) • [System Architecture](#%EF%B8%8F-system-architecture) • [Getting Started](#-getting-started) • [API Documentation](#-api-endpoints) • [Tech Stack](#%EF%B8%8F-tech-stack)

</div>

---

## 🚀 Key Features

*   📂 **Multi-Format Ingestion Engine**: Seamlessly processes `.pdf`, `.png`, `.jpg`, `.jpeg`, and `.txt` files.
*   🔍 **Hybrid Text Extraction & OCR Fallback**: Uses standard programmatic text extraction via PyMuPDF, falling back automatically to OCR (Tesseract & Pillow) if pages are scanned or contain image-only data.
*   🧠 **Advanced RAG Pipeline**: Powered by LangChain, utilizing `RecursiveCharacterTextSplitter` (1000 chunk size, 100 overlap), OpenAI Embeddings, and ChromaDB vector store.
*   💬 **Context-Aware Chatbot with Citations**: Utilizes OpenAI's `gpt-4o` to synthesize accurate responses, complete with exact source filenames and page number citations.
*   🎨 **Premium Glassmorphic UI**: Beautiful, dark-mode React interface styled with Tailwind CSS, with fluid, hardware-accelerated animations using Framer Motion and Lucide icons.
*   🧹 **Corpus Lifecycle Management**: One-click functionality to clear the active vector storage collection and uploaded document cache.

---

## 🛠️ Tech Stack

### Backend
*   **FastAPI**: High-performance web framework for APIs.
*   **LangChain**: Framework for building LLM and RAG pipelines.
*   **ChromaDB**: Lightweight, high-performance vector database.
*   **OpenAI GPT-4o & Embeddings**: Cognitive answering engine and vector representation.
*   **PyMuPDF & Tesseract OCR**: Robust document rendering, text mining, and optical character recognition.

### Frontend
*   **React 19 & Vite**: Ultra-fast build tool and rendering library.
*   **Tailwind CSS**: Modern utility-first styling.
*   **Framer Motion**: Smooth, declarative micro-animations.
*   **Lucide React**: Vector iconography.
*   **Axios**: Reliable HTTP communication client.

---

## ⚙️ System Architecture

```mermaid
graph TD
    %% Styling
    classDef client fill:#3b82f6,stroke:#1d4ed8,stroke-width:2px,color:#fff;
    classDef api fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff;
    classDef docProc fill:#8b5cf6,stroke:#6d28d9,stroke-width:2px,color:#fff;
    classDef vector fill:#f59e0b,stroke:#d97706,stroke-width:2px,color:#fff;
    classDef llm fill:#ec4899,stroke:#be185d,stroke-width:2px,color:#fff;

    subgraph Client Application [Frontend React & Tailwind Client]
        A[User Uploads Document]:::client
        B[User Inputs Query]:::client
    end

    subgraph API Gateway [FastAPI Server]
        C[POST /upload]:::api
        D[POST /query]:::api
        E[DELETE /clear]:::api
    end

    subgraph Extraction Pipeline [Document Processor]
        F{Identify Extension}:::docProc
        G[Extract Text PyMuPDF]:::docProc
        H[OCR Extraction Tesseract]:::docProc
        I[LangChain Splitter Chunking]:::docProc
    end

    subgraph Storage [Vector Database]
        J[OpenAI Embeddings]:::vector
        K[ChromaDB Collection]:::vector
    end

    subgraph Synthesis [RAG Engine]
        L[Vector Similarity Search k=5]:::llm
        M[GPT-4o Context Injection]:::llm
        N[Citation Synthesis & Response]:::llm
    end

    %% Upload Path Flow
    A -->|Files| C
    C --> F
    F -->|PDF| G
    G -->|No Text Detected| H
    F -->|Images PNG/JPG| H
    F -->|TXT| I
    G -->|Text Extracted| I
    H --> I
    I --> J
    J --> K

    %% Query Path Flow
    B -->|Question| D
    D --> L
    K -->|Retrieve Sources| L
    L --> M
    M --> N
    N -->|Answer + Citations| ClientApplication
    
    %% Clear Path Flow
    E -->|Purge Collection| K
```

---

## 🏁 Getting Started

### Prerequisites
*   **Python 3.10+**
*   **Node.js 18+** & **npm**
*   **Tesseract OCR** installed on your system.
    *   *Windows*: Download the installer from [UB Mannheim](https://github.com/UB-Mannheim/tesseract/wiki).
    *   *macOS*: `brew install tesseract`
    *   *Linux*: `sudo apt install tesseract-ocr`
    *   **Note**: On Windows, ensure Tesseract is added to your system environment variables `PATH` (typically `C:\Program Files\Tesseract-OCR`), or specify it directly in `backend/document_processor.py`.

---

### 1. Setup Backend

Navigate to the `backend` directory, create a virtual environment, and install dependencies:

```bash
# Navigate to backend
cd backend

# Create Virtual Environment
python -m venv venv

# Activate Virtual Environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install Dependencies
pip install -r requirements.txt
```

Create a `.env` file in the `backend` directory:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

Start the FastAPI application:

```bash
# Make sure you are in the project ROOT directory to run it as a package module:
cd ..
python -m uvicorn backend.main:app --reload
```

The backend server will run on [http://localhost:8000](http://localhost:8000). You can access the API docs at [http://localhost:8000/docs](http://localhost:8000/docs).

---

### 2. Setup Frontend

Navigate to the `frontend` directory and install packages:

```bash
# Navigate to frontend
cd frontend

# Install packages
npm install

# Start Vite developer server
npm run dev
```

The frontend client will run on [http://localhost:5173](http://localhost:5173).

---

## 📡 API Endpoints

The API is fully documented with OpenAPI. Main interactions occur on the following endpoints:

| Endpoint | Method | Payload | Description |
| :--- | :---: | :--- | :--- |
| `/upload` | `POST` | `multipart/form-data` (file) | Uploads and processes a document. Automatically splits and vectors text content. |
| `/query` | `POST` | `{"question": "string"}` | Executes a similarity search over ChromaDB and queries GPT-4o for a cited answer. |
| `/clear` | `DELETE`| *None* | Flushes the active Chroma vector collection and empties the local file cache. |
| `/health` | `GET` | *None* | Health check endpoint returning backend status. |

---

## 📂 Project Structure

```hl
AI-Powered Document Intelligence System/
│
├── backend/
│   ├── uploads/               # Temporary uploads cache (Git ignored)
│   ├── chroma_db/             # Local database vector storage (Git ignored)
│   ├── .env                   # OpenAI configurations & secrets
│   ├── document_processor.py  # Text extractors & Tesseract OCR fallbacks
│   ├── rag_engine.py          # Vector embeddings splitter and LLM prompt handler
│   ├── main.py                # FastAPI routes & CORS configurations
│   └── requirements.txt       # Backend dependencies
│
├── frontend/
│   ├── public/                # Static frontend assets
│   ├── src/
│   │   ├── assets/            # UI images & SVG styles
│   │   ├── App.jsx            # Main app file containing chatbot & ingestion layout
│   │   ├── App.css            # Stylesheets
│   │   ├── index.css          # Tailwind base configuration
│   │   └── main.jsx           # App entry point
│   ├── package.json           # Frontend scripts & dependencies
│   ├── tailwind.config.js     # Tailwind setup
│   └── vite.config.js         # Vite developer configuration
│
└── assets/
    └── banner.png             # GitHub presentation banner image
```

---

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).
