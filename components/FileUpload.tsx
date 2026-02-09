import React, { useCallback, useRef } from 'react';
import { FileIcon } from './icons/FileIcon';

interface FileUploadProps {
  onFileChange: (file: File | null) => void;
  selectedFile: File | null;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileChange, selectedFile }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file && file.type === 'application/pdf') {
      onFileChange(file);
    } else if (file) { // An invalid file was selected
      onFileChange(null);
      alert('Please select a valid PDF file.');
    }
    // To allow re-selecting the same file, we must clear the input's value.
    if (event.target) {
        event.target.value = '';
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type === 'application/pdf') {
      onFileChange(file);
    } else if (file) { // An invalid file was dropped
      onFileChange(null);
      alert('Please select a valid PDF file.');
    }
  }, [onFileChange]);

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div className="bg-gray-800/50 rounded-xl shadow-2xl p-6 border border-gray-700">
      <h2 className="text-xl font-bold text-white mb-4">1. Upload PDF</h2>
      <label
        htmlFor="file-upload"
        className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-800 hover:bg-gray-700 transition-colors"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 pointer-events-none">
          <FileIcon />
          {selectedFile ? (
             <p className="mt-2 text-sm text-gray-400 text-center">
                <span className="font-semibold text-indigo-400">{selectedFile.name}</span> selected.
             </p>
          ) : (
            <>
                <p className="mb-2 text-sm text-gray-400">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">PDF files only</p>
            </>
          )}
        </div>
        <input
          ref={fileInputRef}
          id="file-upload"
          type="file"
          className="hidden"
          accept="application/pdf"
          onChange={handleFileChange}
        />
      </label>
    </div>
  );
};

export default FileUpload;
