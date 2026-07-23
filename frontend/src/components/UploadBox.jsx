import { useState } from "react";
import api from "../services/api";

export default function UploadBox() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const uploadPDF = async () => {
    if (!file) {
      setMessage("Please select a PDF first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post("/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage(response.data.message);
    } catch (error) {
      console.error(error);
      setMessage("Upload failed.");
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-xl">
      <h2 className="text-2xl font-bold mb-6">
        Upload Product Manual
      </h2>

      <input
        type="file"
        accept=".pdf"
        onChange={(e) => {
          setFile(e.target.files[0]);
        }}
        className="block w-full mb-6 border p-2 rounded"
      />

      {file && (
        <p className="mb-4 text-blue-600">
          Selected: {file.name}
        </p>
      )}

      <button
        onClick={uploadPDF}
        className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
      >
        Upload PDF
      </button>

      {message && (
        <p className="mt-4 font-semibold text-green-600">
          {message}
        </p>
      )}
    </div>
  );
}