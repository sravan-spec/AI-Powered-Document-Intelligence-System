import os
import fitz  # PyMuPDF
from PIL import Image
import pytesseract
import io
from langchain.schema import Document

class DocumentProcessor:
    def __init__(self):
        # You might need to set the tesseract path if it's not in your PATH
        # pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
        pass

    def extract_text(self, file_path: str) -> list[Document]:
        extension = os.path.splitext(file_path)[1].lower()
        if extension == '.pdf':
            return self._process_pdf(file_path)
        elif extension in ['.png', '.jpg', '.jpeg']:
            return self._process_image(file_path)
        elif extension == '.txt':
            return self._process_text(file_path)
        else:
            raise ValueError(f"Unsupported file type: {extension}")

    def _process_pdf(self, file_path: str) -> list[Document]:
        documents = []
        doc = fitz.open(file_path)
        for page_num in range(len(doc)):
            page = doc[page_num]
            text = page.get_text()
            
            # If text is empty, try OCR on the page
            if not text.strip():
                pix = page.get_pixmap()
                img = Image.open(io.BytesIO(pix.tobytes()))
                text = pytesseract.image_to_string(img)
            
            metadata = {
                "source": os.path.basename(file_path),
                "page": page_num + 1,
                "type": "pdf"
            }
            documents.append(Document(page_content=text, metadata=metadata))
        doc.close()
        return documents

    def _process_image(self, file_path: str) -> list[Document]:
        img = Image.open(file_path)
        text = pytesseract.image_to_string(img)
        metadata = {
            "source": os.path.basename(file_path),
            "type": "image"
        }
        return [Document(page_content=text, metadata=metadata)]

    def _process_text(self, file_path: str) -> list[Document]:
        with open(file_path, 'r', encoding='utf-8') as f:
            text = f.read()
        metadata = {
            "source": os.path.basename(file_path),
            "type": "text"
        }
        return [Document(page_content=text, metadata=metadata)]
