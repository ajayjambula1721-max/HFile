
from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
from pdf2docx import Converter
import os
import uuid
import subprocess

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = "uploads"
OUTPUT_FOLDER = "converted"

LIBREOFFICE_PATH = r"C:\Program Files\LibreOffice\program\soffice.exe"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "FileTools API is running!",
        "tools": ["PDF to Word", "Word to PDF"]
    })


# PDF TO WORD
@app.route("/api/pdf-to-word", methods=["POST"])
def pdf_to_word():
    pdf_path = None
    docx_path = None

    try:
        if "file" not in request.files:
            return jsonify({"error": "No PDF file uploaded"}), 400

        file = request.files["file"]

        if not file.filename.lower().endswith(".pdf"):
            return jsonify({"error": "Please upload a PDF file"}), 400

        file_id = str(uuid.uuid4())

        pdf_path = os.path.join(UPLOAD_FOLDER, file_id + ".pdf")
        docx_path = os.path.join(OUTPUT_FOLDER, file_id + ".docx")

        file.save(pdf_path)

        converter = Converter(pdf_path)

        try:
            converter.convert(docx_path)
        finally:
            converter.close()

        if not os.path.exists(docx_path):
            raise Exception("Word document was not generated")

        return send_file(
            docx_path,
            as_attachment=True,
            download_name="FileTools-Converted.docx"
        )

    except Exception as error:
        print("PDF to Word error:", error)
        return jsonify({"error": "PDF to Word conversion failed"}), 500


# WORD TO PDF
@app.route("/api/word-to-pdf", methods=["POST"])
def word_to_pdf():
    docx_path = None
    pdf_path = None

    try:
        if "file" not in request.files:
            return jsonify({"error": "No Word file uploaded"}), 400

        file = request.files["file"]

        if not file.filename.lower().endswith(".docx"):
            return jsonify({"error": "Please upload a DOCX file"}), 400

        file_id = str(uuid.uuid4())

        docx_path = os.path.abspath(
            os.path.join(UPLOAD_FOLDER, file_id + ".docx")
        )

        pdf_path = os.path.abspath(
            os.path.join(OUTPUT_FOLDER, file_id + ".pdf")
        )

        file.save(docx_path)

        if not os.path.exists(LIBREOFFICE_PATH):
            raise Exception("LibreOffice not found")

        result = subprocess.run(
            [
                LIBREOFFICE_PATH,
                "--headless",
                "--convert-to", "pdf",
                "--outdir", OUTPUT_FOLDER,
                docx_path
            ],
            capture_output=True,
            text=True,
            timeout=120
        )

        if result.returncode != 0:
            print("LibreOffice error:", result.stderr)
            raise Exception("Conversion failed")

        generated_pdf = os.path.join(
            OUTPUT_FOLDER,
            os.path.basename(docx_path).replace(".docx", ".pdf")
        )

        if not os.path.exists(generated_pdf):
            raise Exception("PDF was not generated")

        return send_file(
            generated_pdf,
            as_attachment=True,
            download_name="FileTools-Converted.pdf"
        )

    except Exception as error:
        print("Word to PDF error:", error)
        return jsonify({"error": "Word to PDF conversion failed"}), 500


if __name__ == "__main__":
    if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
