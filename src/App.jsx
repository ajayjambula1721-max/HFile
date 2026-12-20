import "./App.css";
import React, { useRef, useState } from "react";
import {
  FileText,
  Image,
  FileImage,
  QrCode,
  Minimize,
  Moon,
  Sun,
  Search,
  ArrowLeft,
  Upload,
  Download,
  X,
  CheckCircle,
  Loader,
  ShieldCheck,
  Zap,
  Files,
} from "lucide-react";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";

// -------------------- TOOL LIST --------------------

const tools = [
  {
    name: "Image Compressor",
    description: "Compress images without losing much quality.",
    icon: Minimize,
    color: "blue",
    category: "Image Tools",
  },
  {
    name: "PDF to Word",
    description: "Convert PDF documents into editable Word files.",
    icon: FileText,
    color: "purple",
    category: "PDF Tools",
  },
  {
    name: "Word to PDF",
    description: "Convert Word documents into PDF format.",
    icon: FileText,
    color: "green",
    category: "PDF Tools",
  },
  {
    name: "Image to PDF",
    description: "Convert multiple images into one PDF.",
    icon: FileImage,
    color: "orange",
    category: "PDF Tools",
  },
  {
    name: "Image to QR Code",
    description: "Create QR codes for your images.",
    icon: QrCode,
    color: "pink",
    category: "Image Tools",
  },
  {
    name: "QR Code Generator",
    description: "Generate QR codes from text or links.",
    icon: QrCode,
    color: "cyan",
    category: "Other Tools",
  },
];

// -------------------- HELPER --------------------

function formatSize(bytes) {
  if (!bytes) return "0 KB";
  return bytes < 1024 * 1024
    ? (bytes / 1024).toFixed(2) + " KB"
    : (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

// -------------------- IMAGE COMPRESSOR --------------------

function ImageCompressor({ onBack }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [quality, setQuality] = useState(75);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function selectFile(selected) {
    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (selected.size > 100 * 1024 * 1024) {
      setError("Image size must be below 100 MB.");
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setResult(null);
    setError("");
  }

  function compressImage() {
    if (!file) return;

    setLoading(true);
    setError("");

    const image = new window.Image();
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;

        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              setError("Image compression failed.");
              setLoading(false);
              return;
            }

            setResult({
              blob,
              url: URL.createObjectURL(blob),
              size: blob.size,
            });
            setLoading(false);
          },
          "image/webp",
          quality / 100
        );
      } catch {
        setError("Something went wrong while compressing.");
        setLoading(false);
      }
    };

    image.onerror = () => {
      setError("Unable to read this image.");
      setLoading(false);
    };

    image.src = preview;
  }

  function reset() {
    if (preview) URL.revokeObjectURL(preview);
    if (result?.url) URL.revokeObjectURL(result.url);
    setFile(null);
    setPreview("");
    setResult(null);
    setError("");
    setQuality(75);
  }

  return (
    <div className="compressor-page">
      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={18} /> Back to Tools
      </button>

      <div className="compressor-heading">
        <div className="tool-icon blue">
          <Minimize size={30} />
        </div>
        <h1>Image Compressor</h1>
        <p>Reduce image size while maintaining good quality.</p>
      </div>

      <div className="compressor-card">
        {!file ? (
          <div
            className="pdf-upload-area"
            onClick={() => inputRef.current.click()}
          >
            <Upload size={40} />
            <h3>Upload your image</h3>
            <p>Click to browse JPG, PNG or other image files</p>
            <span>Maximum file size: 100 MB</span>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => selectFile(e.target.files[0])}
            />
          </div>
        ) : (
          <>
            <div className="pdf-list-heading">
              <h3>Selected Image</h3>
              <button className="reset-btn" onClick={reset}>
                <X size={16} /> Remove
              </button>
            </div>

            <img
              src={preview}
              alt="Preview"
              style={{
                width: "100%",
                maxHeight: "300px",
                objectFit: "contain",
                borderRadius: "12px",
              }}
            />

            <p>File: {file.name}</p>
            <p>Original size: {formatSize(file.size)}</p>

            <div style={{ margin: "25px 0" }}>
              <label>
                Image Quality: <strong>{quality}%</strong>
              </label>
              <input
                type="range"
                min="10"
                max="100"
                value={quality}
                onChange={(e) => {
                  setQuality(Number(e.target.value));
                  setResult(null);
                }}
                style={{ width: "100%" }}
              />
            </div>

            <button
              className="primary-btn compress-action"
              onClick={compressImage}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader size={18} /> Compressing...
                </>
              ) : (
                <>
                  <Minimize size={18} /> Compress Image
                </>
              )}
            </button>

            {result && (
              <div className="success-message">
                <CheckCircle size={20} />
                <div>
                  <strong>Compression completed!</strong>
                  <p>New size: {formatSize(result.size)}</p>
                  <p>
                    Saved:{" "}
                    {Math.max(
                      0,
                      ((file.size - result.size) / file.size) * 100
                    ).toFixed(1)}
                    %
                  </p>
                  <a
                    href={result.url}
                    download="FileTools-compressed.webp"
                    className="primary-btn"
                  >
                    <Download size={18} /> Download Image
                  </a>
                </div>
              </div>
            )}
          </>
        )}

        {error && <p className="error-message">{error}</p>}
      </div>

      <p className="compressor-note">
        <ShieldCheck size={16} /> Your image is processed in your browser.
      </p>
    </div>
  );
}

// -------------------- IMAGE TO PDF --------------------

function ImageToPDF({ onBack }) {
  const inputRef = useRef(null);
  const [images, setImages] = useState([]);
  const [pageSize, setPageSize] = useState("a4");
  const [orientation, setOrientation] = useState("portrait");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function addImages(files) {
    const selected = Array.from(files).filter((file) =>
      file.type.startsWith("image/")
    );

    setImages((previous) => [
      ...previous,
      ...selected.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    ]);
    setError("");
  }

  function removeImage(index) {
    setImages((previous) => {
      URL.revokeObjectURL(previous[index].url);
      return previous.filter((_, i) => i !== index);
    });
  }

  async function createPDF() {
    if (!images.length) {
      setError("Please select at least one image.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const pdf = new jsPDF(orientation, "mm", pageSize);

      for (let i = 0; i < images.length; i++) {
        const image = new window.Image();

        await new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = reject;
          image.src = images[i].url;
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const ratio = Math.min(
          pageWidth / image.width,
          pageHeight / image.height
        );

        const width = image.width * ratio;
        const height = image.height * ratio;

        if (i > 0) pdf.addPage();

        const x = (pageWidth - width) / 2;
        const y = (pageHeight - height) / 2;

        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        canvas.getContext("2d").drawImage(image, 0, 0);

        const data = canvas.toDataURL("image/jpeg", 0.92);
        pdf.addImage(data, "JPEG", x, y, width, height);
      }

      pdf.save("FileTools-Images.pdf");
    } catch {
      setError("Unable to create PDF. Please try another image.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="compressor-page">
      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={18} /> Back to Tools
      </button>

      <div className="compressor-heading">
        <div className="tool-icon orange">
          <FileImage size={30} />
        </div>
        <h1>Image to PDF</h1>
        <p>Convert multiple images into a single PDF document.</p>
      </div>

      <div className="compressor-card">
        <div
          className="pdf-upload-area"
          onClick={() => inputRef.current.click()}
        >
          <Upload size={36} />
          <h3>Select Images</h3>
          <p>Click here to upload JPG, PNG and other images</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              addImages(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {images.length > 0 && (
          <>
            <div className="pdf-list-heading">
              <h3>Selected Images ({images.length})</h3>
              <button
                className="reset-btn"
                onClick={() => {
                  images.forEach((item) => URL.revokeObjectURL(item.url));
                  setImages([]);
                }}
              >
                Clear All
              </button>
            </div>

            <div className="image-preview-grid">
              {images.map((item, index) => (
                <div key={index} className="image-preview-item">
                  <img
                    src={item.url}
                    alt={item.file.name}
                    style={{
                      width: "100%",
                      height: "120px",
                      objectFit: "cover",
                    }}
                  />
                  <p>{item.file.name}</p>
                  <button onClick={() => removeImage(index)}>
                    <X size={16} /> Remove
                  </button>
                </div>
              ))}
            </div>

            <div style={{ margin: "20px 0" }}>
              <label>Page Size</label>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value)}
              >
                <option value="a4">A4</option>
                <option value="letter">Letter</option>
              </select>

              <label style={{ marginLeft: "15px" }}>Orientation</label>
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value)}
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>

            <button
              className="primary-btn compress-action"
              onClick={createPDF}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader size={18} /> Creating PDF...
                </>
              ) : (
                <>
                  <Download size={18} /> Convert to PDF
                </>
              )}
            </button>
          </>
        )}

        {error && <p className="error-message">{error}</p>}
      </div>
    </div>
  );
}

// -------------------- PDF TO WORD --------------------

function PDFToWord({ onBack }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function selectFile(selected) {
    setError("");
    setSuccess("");

    if (!selected) return;

    if (selected.type !== "application/pdf" &&
        !selected.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a PDF file.");
      return;
    }

    if (selected.size > 100 * 1024 * 1024) {
      setError("File size must be below 100 MB.");
      return;
    }

    setFile(selected);
  }

  async function convertPDF() {
    if (!file) {
      setError("Please select a PDF file first.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        "https://hfile-docker.onrender.com/api/pdf-to-word",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        let message = "PDF conversion failed.";

        try {
          const data = await response.json();
          message = data.error || message;
        } catch {
          // Keep the default message.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "FileTools-Converted.docx";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setSuccess("Your Word document has been downloaded!");
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the backend. Please make sure Flask is running on port 5000."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="compressor-page">
      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={18} /> Back to Tools
      </button>

      <div className="compressor-heading">
        <div className="tool-icon purple">
          <FileText size={30} />
        </div>
        <h1>PDF to Word</h1>
        <p>Convert your PDF documents into editable Word files.</p>
      </div>

      <div className="compressor-card">
        <div
          className="pdf-upload-area"
          onClick={() => inputRef.current.click()}
        >
          <Upload size={40} />
          <h3>Upload your PDF</h3>
          <p>Click to browse and select a PDF document</p>
          <span>Maximum file size: 100 MB</span>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={(e) => selectFile(e.target.files[0])}
          />
        </div>

        {file && (
          <div className="pdf-list-heading">
            <div>
              <h3>{file.name}</h3>
              <p>{formatSize(file.size)}</p>
            </div>
            <button
              className="reset-btn"
              onClick={() => {
                setFile(null);
                setError("");
                setSuccess("");
                if (inputRef.current) inputRef.current.value = "";
              }}
            >
              <X size={16} /> Remove
            </button>
          </div>
        )}

        <button
          className="primary-btn compress-action"
          onClick={convertPDF}
          disabled={!file || loading}
        >
          {loading ? (
            <>
              <Loader size={18} /> Converting...
            </>
          ) : (
            <>
              <Download size={18} /> Convert to Word
            </>
          )}
        </button>

        {error && <p className="error-message">{error}</p>}

        {success && (
          <p className="success-message">
            <CheckCircle size={18} /> {success}
          </p>
        )}
      </div>

      <p className="compressor-note">
        <ShieldCheck size={16} /> Your document is processed by your local
        FileTools backend.
      </p>
    </div>
  );
}


// -------------------- WORD TO PDF --------------------

function WordToPDF({ onBack }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function selectFile(selected) {
    setError("");
    setSuccess("");

    if (!selected) return;

    if (!selected.name.toLowerCase().endsWith(".docx")) {
      setError("Please select a Word document (.docx).");
      return;
    }

    if (selected.size > 100 * 1024 * 1024) {
      setError("File size must be below 100 MB.");
      return;
    }

    setFile(selected);
  }

  async function convertWord() {
    if (!file) {
      setError("Please select a Word document first.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        "https://hfile-docker.onrender.com/api/word-to-pdf",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        let message = "Word to PDF conversion failed.";

        try {
          const data = await response.json();
          message = data.error || message;
        } catch {
          // Keep the default message.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "FileTools-Converted.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setSuccess("Your PDF document has been downloaded!");
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the backend. Please make sure Flask is running on port 5000."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="compressor-page">
      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={18} /> Back to Tools
      </button>

      <div className="compressor-heading">
        <div className="tool-icon green">
          <FileText size={30} />
        </div>
        <h1>Word to PDF</h1>
        <p>Convert your Word documents into PDF files.</p>
      </div>

      <div className="compressor-card">
        <div
          className="pdf-upload-area"
          onClick={() => inputRef.current.click()}
        >
          <Upload size={40} />
          <h3>Upload your Word document</h3>
          <p>Click to browse and select a DOCX document</p>
          <span>Maximum file size: 100 MB</span>
          <input
            ref={inputRef}
            type="file"
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            hidden
            onChange={(e) => {
              selectFile(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </div>

        {file && (
          <div className="pdf-list-heading">
            <div>
              <h3>{file.name}</h3>
              <p>{formatSize(file.size)}</p>
            </div>
            <button
              className="reset-btn"
              onClick={() => {
                setFile(null);
                setError("");
                setSuccess("");
                if (inputRef.current) inputRef.current.value = "";
              }}
            >
              <X size={16} /> Remove
            </button>
          </div>
        )}

        <button
          className="primary-btn compress-action"
          onClick={convertWord}
          disabled={!file || loading}
        >
          {loading ? (
            <>
              <Loader size={18} /> Converting...
            </>
          ) : (
            <>
              <Download size={18} /> Convert to PDF
            </>
          )}
        </button>

        {error && <p className="error-message">{error}</p>}

        {success && (
          <p className="success-message">
            <CheckCircle size={18} /> {success}
          </p>
        )}
      </div>

      <p className="compressor-note">
        <ShieldCheck size={16} /> Your document is processed by your local
        FileTools backend.
      </p>
    </div>
  );
}


// -------------------- IMAGE TO QR CODE --------------------

function ImageToQRCode({ onBack }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  function selectImage(selected) {
    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      setError("Please choose an image smaller than 10 MB.");
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setQrDataUrl("");
    setImageUrl("");
    setStatus("");
    setError("");
  }

  async function uploadAndGenerate() {
    if (!file) {
      setError("Please select an image first.");
      return;
    }

    setLoading(true);
    setError("");
    setStatus("Uploading your image securely...");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "filetools_upload");

      const response = await fetch(
        "https://api.cloudinary.com/v1_1/xilakfcb/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.secure_url) {
        throw new Error(
          data.error?.message || "Image upload failed. Please try again."
        );
      }

      setStatus("Generating your QR code...");
      const generatedQR = await QRCode.toDataURL(data.secure_url, {
        width: 360,
        margin: 2,
        errorCorrectionLevel: "H",
      });

      setImageUrl(data.secure_url);
      setQrDataUrl(generatedQR);
      setStatus("Your image QR code is ready!");
    } catch (err) {
      setError(
        err.message ||
          "Something went wrong. Check your internet connection and try again."
      );
      setStatus("");
    } finally {
      setLoading(false);
    }
  }

  function resetTool() {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview("");
    setQrDataUrl("");
    setImageUrl("");
    setStatus("");
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function copyImageLink() {
    try {
      await navigator.clipboard.writeText(imageUrl);
      setStatus("Image link copied to clipboard!");
    } catch {
      setError("Could not copy the link. Please copy it from the field.");
    }
  }

  return (
    <div className="compressor-page">
      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={18} /> Back to Tools
      </button>

      <div className="compressor-heading">
        <div className="tool-icon pink">
          <QrCode size={30} />
        </div>
        <h1>Image to QR Code</h1>
        <p>Upload an image and create a QR code that opens it on any device.</p>
      </div>

      <div className="compressor-card">
        <div
          className="pdf-upload-area"
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              inputRef.current?.click();
            }
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => selectImage(event.target.files?.[0])}
          />
          {preview ? (
            <img
              src={preview}
              alt="Selected image preview"
              style={{
                maxWidth: "100%",
                maxHeight: "220px",
                objectFit: "contain",
                borderRadius: "12px",
              }}
            />
          ) : (
            <>
              <Upload size={34} />
              <h3>Choose an image</h3>
              <p>Click here to upload JPG, PNG, WEBP or another image format</p>
            </>
          )}
        </div>

        {file && (
          <div className="selected-file">
            <FileImage size={20} />
            <span>{file.name} · {formatSize(file.size)}</span>
            <button
              type="button"
              className="icon-btn"
              onClick={resetTool}
              aria-label="Remove image"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <button
          className="primary-btn compress-action"
          onClick={uploadAndGenerate}
          disabled={!file || loading}
        >
          {loading ? (
            <>
              <Loader size={18} className="spin" /> Please wait...
            </>
          ) : (
            <>
              <QrCode size={18} /> Upload Image & Generate QR
            </>
          )}
        </button>

        {status && (
          <p className="success-message">
            <CheckCircle size={18} /> {status}
          </p>
        )}

        {error && <p className="error-message">{error}</p>}

        {qrDataUrl && (
          <div className="qr-result">
            <h3>Your Image QR Code</h3>
            <p>Scan this code with a phone camera to open your uploaded image.</p>
            <img
              src={qrDataUrl}
              alt="Generated QR code for uploaded image"
              style={{
                display: "block",
                width: "min(100%, 320px)",
                margin: "18px auto",
                borderRadius: "12px",
                background: "#fff",
                padding: "12px",
              }}
            />
            <a
              className="primary-btn"
              href={qrDataUrl}
              download="FileTools-Image-QR.png"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                textDecoration: "none",
              }}
            >
              <Download size={18} /> Download QR Code
            </a>

            <div style={{ marginTop: "18px", textAlign: "left" }}>
              <label htmlFor="image-public-link">Uploaded image link</label>
              <input
                id="image-public-link"
                type="text"
                value={imageUrl}
                readOnly
                style={{ width: "100%", marginTop: "8px" }}
              />
              <button
                type="button"
                className="secondary-btn"
                onClick={copyImageLink}
                style={{ marginTop: "10px" }}
              >
                Copy Image Link
              </button>
            </div>
          </div>
        )}

        <p className="compressor-note">
          <ShieldCheck size={16} /> Images are uploaded to Cloudinary to create
          a link that can be opened from other devices. Maximum file size: 10 MB.
        </p>
      </div>
    </div>
  );
}


// -------------------- QR CODE GENERATOR --------------------

function QRCodeGenerator({ onBack }) {
  const [contentType, setContentType] = useState("text");
  const [content, setContent] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [size, setSize] = useState(360);
  const [foreground, setForeground] = useState("#111827");
  const [background, setBackground] = useState("#ffffff");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function getQRContent() {
    const value = content.trim();

    if (contentType === "url") {
      return /^https?:\/\//i.test(value) ? value : `https://${value}`;
    }
    if (contentType === "email") {
      return `mailto:${value}`;
    }
    if (contentType === "phone") {
      return `tel:${value.replace(/[^\d+]/g, "")}`;
    }
    return value;
  }

  async function generateQRCode() {
    setError("");
    setSuccess("");

    if (!content.trim()) {
      setError("Please enter some text or information first.");
      return;
    }

    if (contentType === "url" && !/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}/i.test(content.trim())) {
      setError("Please enter a valid website address.");
      return;
    }

    if (contentType === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (contentType === "phone" && content.replace(/[^\d]/g, "").length < 5) {
      setError("Please enter a valid phone number.");
      return;
    }

    try {
      const dataUrl = await QRCode.toDataURL(getQRContent(), {
        width: Number(size),
        margin: 2,
        errorCorrectionLevel: "H",
        color: {
          dark: foreground,
          light: background,
        },
      });
      setQrDataUrl(dataUrl);
      setSuccess("Your QR code has been generated successfully!");
    } catch {
      setError("Unable to generate the QR code. Please try again.");
    }
  }

  async function copyContent() {
    try {
      await navigator.clipboard.writeText(getQRContent());
      setSuccess("Content copied to clipboard!");
      setError("");
    } catch {
      setError("Unable to copy. Please select and copy the text manually.");
    }
  }

  function resetGenerator() {
    setContent("");
    setQrDataUrl("");
    setError("");
    setSuccess("");
    setContentType("text");
    setSize(360);
    setForeground("#111827");
    setBackground("#ffffff");
  }

  return (
    <div className="compressor-page">
      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={18} /> Back to Tools
      </button>

      <div className="compressor-heading">
        <div className="tool-icon cyan">
          <QrCode size={30} />
        </div>
        <h1>QR Code Generator</h1>
        <p>Turn text, website links and contact details into downloadable QR codes.</p>
      </div>

      <div className="compressor-card">
        <div style={{ display: "grid", gap: "18px" }}>
          <div>
            <label htmlFor="qr-content-type">What would you like to add?</label>
            <select
              id="qr-content-type"
              value={contentType}
              onChange={(event) => {
                setContentType(event.target.value);
                setQrDataUrl("");
                setError("");
                setSuccess("");
              }}
              style={{ width: "100%", marginTop: "8px" }}
            >
              <option value="text">Plain Text</option>
              <option value="url">Website URL</option>
              <option value="email">Email Address</option>
              <option value="phone">Phone Number</option>
            </select>
          </div>

          <div>
            <label htmlFor="qr-content">
              {contentType === "url"
                ? "Website address"
                : contentType === "email"
                ? "Email address"
                : contentType === "phone"
                ? "Phone number"
                : "Enter your text"}
            </label>
            <textarea
              id="qr-content"
              rows={4}
              value={content}
              onChange={(event) => {
                setContent(event.target.value);
                setQrDataUrl("");
                setError("");
                setSuccess("");
              }}
              placeholder={
                contentType === "url"
                  ? "example.com"
                  : contentType === "email"
                  ? "name@example.com"
                  : contentType === "phone"
                  ? "+91 9876543210"
                  : "Type anything you want to share..."
              }
              style={{ width: "100%", marginTop: "8px", resize: "vertical" }}
            />
            <p style={{ fontSize: "13px", opacity: 0.7, marginTop: "6px" }}>
              {contentType === "url"
                ? "Scanning the QR code will open this website."
                : contentType === "email"
                ? "Scanning will open the phone's email app."
                : contentType === "phone"
                ? "Scanning will open the phone dialer."
                : "Your text will appear when someone scans the QR code."}
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "16px" }}>
            <div>
              <label htmlFor="qr-size">QR Code Size</label>
              <select
                id="qr-size"
                value={size}
                onChange={(event) => {
                  setSize(Number(event.target.value));
                  setQrDataUrl("");
                }}
                style={{ width: "100%", marginTop: "8px" }}
              >
                <option value={240}>Small (240 × 240)</option>
                <option value={360}>Medium (360 × 360)</option>
                <option value={600}>Large (600 × 600)</option>
                <option value={1000}>Extra Large (1000 × 1000)</option>
              </select>
            </div>
            <div>
              <label htmlFor="qr-foreground">QR Colour</label>
              <input
                id="qr-foreground"
                type="color"
                value={foreground}
                onChange={(event) => {
                  setForeground(event.target.value);
                  setQrDataUrl("");
                }}
                style={{ display: "block", width: "100%", height: "42px", marginTop: "8px" }}
              />
            </div>
            <div>
              <label htmlFor="qr-background">Background Colour</label>
              <input
                id="qr-background"
                type="color"
                value={background}
                onChange={(event) => {
                  setBackground(event.target.value);
                  setQrDataUrl("");
                }}
                style={{ display: "block", width: "100%", height: "42px", marginTop: "8px" }}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <button
              className="primary-btn compress-action"
              onClick={generateQRCode}
              disabled={!content.trim()}
            >
              <QrCode size={18} /> Generate QR Code
            </button>
            <button type="button" className="secondary-btn" onClick={resetGenerator}>
              <X size={17} /> Reset
            </button>
          </div>
        </div>

        {error && <p className="error-message">{error}</p>}
        {success && (
          <p className="success-message">
            <CheckCircle size={18} /> {success}
          </p>
        )}

        {qrDataUrl && (
          <div className="qr-result" style={{ marginTop: "28px", textAlign: "center" }}>
            <h3>Your QR Code</h3>
            <p>Scan this code using a phone camera or QR scanner.</p>
            <img
              src={qrDataUrl}
              alt="Generated QR code"
              style={{
                display: "block",
                width: "min(100%, 340px)",
                height: "auto",
                margin: "18px auto",
                padding: "12px",
                background: "#ffffff",
                borderRadius: "12px",
              }}
            />
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px" }}>
              <a
                className="primary-btn"
                href={qrDataUrl}
                download="FileTools-QR-Code.png"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  textDecoration: "none",
                }}
              >
                <Download size={18} /> Download PNG
              </a>
              <button type="button" className="secondary-btn" onClick={copyContent}>
                Copy Content
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="compressor-note">
        <ShieldCheck size={16} /> QR codes are generated directly in your browser. Your entered content is not uploaded.
      </p>
    </div>
  );
}


// -------------------- MAIN APP --------------------


// -------------------- MAIN APP --------------------

function App() {
  const [selectedTool, setSelectedTool] = useState(null);
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("filetools-theme") === "dark";
  });

  function toggleTheme() {
    setDarkMode((previous) => {
      const next = !previous;
      localStorage.setItem("filetools-theme", next ? "dark" : "light");
      return next;
    });
  }

  function openTool(name) {
    setSelectedTool(name);
  }

  function goHome() {
    setSelectedTool(null);
  }

  const filteredTools = tools.filter((tool) =>
    (tool.name + " " + tool.description)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  let selectedPage = null;

  if (selectedTool === "Image Compressor") {
    selectedPage = <ImageCompressor onBack={goHome} />;
  } else if (selectedTool === "Image to PDF") {
    selectedPage = <ImageToPDF onBack={goHome} />;
  } else if (selectedTool === "PDF to Word") {
    selectedPage = <PDFToWord onBack={goHome} />;
  } else if (selectedTool === "Word to PDF") {
    selectedPage = <WordToPDF onBack={goHome} />;
  } else if (selectedTool === "Image to QR Code") {
    selectedPage = <ImageToQRCode onBack={goHome} />;
  } else if (selectedTool === "QR Code Generator") {
    selectedPage = <QRCodeGenerator onBack={goHome} />;
  }

  if (selectedPage) {
    return (
      <div className={`theme-shell ${darkMode ? "dark-mode" : ""}`}>
        <button
          className="theme-toggle tool-theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title="Switch theme"
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {selectedPage}
      </div>
    );
  }

  return (
    <div className={darkMode ? "app dark-mode" : "app"}>
      <header className="navbar">
        <div className="logo">
          <Files size={28} />
          <span>FileTools</span>
        </div>

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title="Switch theme"
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </header>

      <main className="home-container">
        <section className="hero-section">
          <div className="hero-badge">
            <Zap size={15} /> All-in-One File Tools
          </div>

          <h1>
            Every File Tool.
            <br />
            <span>One Simple Place.</span>
          </h1>

          <p>
            Compress, convert and manage your files easily with our free
            online tools.
          </p>

          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search for a tool..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </section>

        <section className="tools-section">
          <div className="section-heading">
            <div>
              <h2>Explore All Tools</h2>
              <p>Choose the tool you need and get started.</p>
            </div>
            <span>{filteredTools.length} Tools</span>
          </div>

          <div className="tools-grid">
            {filteredTools.map((tool) => {
              const Icon = tool.icon;

              return (
                <button
                  className="tool-card"
                  key={tool.name}
                  onClick={() => openTool(tool.name)}
                >
                  <div className={`tool-icon ${tool.color}`}>
                    <Icon size={27} />
                  </div>

                  <div className="tool-card-content">
                    <span className="tool-category">
                      {tool.category}
                    </span>
                    <h3>{tool.name}</h3>
                    <p>{tool.description}</p>
                  </div>

                  <span className="tool-arrow">→</span>
                </button>
              );
            })}
          </div>

          {filteredTools.length === 0 && (
            <p className="no-results">
              No tools found. Try another search.
            </p>
          )}
        </section>

        <section className="features-section">
          <div>
            <ShieldCheck size={25} />
            <h3>Secure Processing</h3>
            <p>Your files are handled with care.</p>
          </div>

          <div>
            <Zap size={25} />
            <h3>Fast & Simple</h3>
            <p>Easy-to-use tools for everyday tasks.</p>
          </div>

          <div>
            <Files size={25} />
            <h3>Multiple Tools</h3>
            <p>Useful file tools in one place.</p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="logo">
          <Files size={22} />
          FileTools
        </div>
        <p>© 2026 FileTools. All rights reserved.</p>
        <p>Simple tools. Smarter work.</p>
      </footer>
    </div>
  );
}

export default App;
