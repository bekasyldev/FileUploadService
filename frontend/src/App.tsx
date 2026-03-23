import React, { useState } from 'react';
import axios, { type AxiosProgressEvent } from 'axios';

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [status, setStatus] = useState<UploadStatus>('idle');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]; 
    if (selectedFile) {
      setFile(selectedFile);
      setProgress(0); 
      setStatus('idle');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setStatus('uploading');

    try {
      const response = await axios.get(
        `http://localhost:8000/api/get-presigned-url?fileName=${file.name}&fileType=${file.type}`
      );
      const presignedUrl = response.data.url;

      await axios.put(presignedUrl, file, {
        headers: {
          'Content-Type': file.type
        },
        onUploadProgress: (progressEvent: AxiosProgressEvent) => {
          if (progressEvent.total) {
            const percentComplete = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setProgress(percentComplete); 
          }
        }
      });

      setStatus('success');
    } catch (error) {
      console.error('Upload failed:', error);
      setStatus('error');
    }
  };

  return (
    <div className="flex w-full h-screen items-center justify-center bg-gray-100">
      <div className="flex flex-col items-center">
        
        <label className="w-64 flex flex-col items-center px-4 py-6 bg-white text-blue-500 rounded-lg shadow-lg tracking-wide uppercase border border-blue-500 cursor-pointer hover:bg-blue-500 hover:text-white transition-colors duration-200">
          <svg className="w-8 h-8" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
          </svg>
          <span className="mt-2 text-base leading-normal">
            {file ? 'Change File' : 'Select a file'}
          </span>
          <input type="file" className="hidden" onChange={handleFileChange} />
        </label>

        {file && status === 'idle' && (
          <div className="mt-4 flex flex-col items-center">
            <p className="text-gray-600 text-sm mb-3">Selected: {file.name}</p>
            <button 
              onClick={handleUpload}
              className="px-6 py-2 bg-green-500 text-white rounded shadow hover:bg-green-600 transition-colors"
            >
              Start Upload
            </button>
          </div>
        )}

        {status !== 'idle' && (
          <div className="w-64 mt-6">
            <div className="flex justify-between mb-1">
              <span className="text-sm font-medium text-blue-700">
                {status === 'uploading' ? 'Uploading...' : status === 'success' ? 'Complete!' : 'Error'}
              </span>
              <span className="text-sm font-medium text-blue-700">{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className={`h-2.5 rounded-full transition-all duration-300 ${status === 'error' ? 'bg-red-500' : 'bg-blue-600'}`}
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;