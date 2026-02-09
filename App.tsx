
import React, { useState, useCallback, useEffect } from 'react';
import { usePdfConverter } from './hooks/usePdfConverter';
import { ImageFormat, ConversionSettings } from './types';
import { DPI_OPTIONS } from './constants';
import FileUpload from './components/FileUpload';
import SettingsPanel from './components/SettingsPanel';
import ImageGrid from './components/ImageGrid';
import Spinner from './components/Spinner';

const App: React.FC = () => {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [settings, setSettings] = useState<ConversionSettings>({
    format: ImageFormat.PNG,
    dpi: 300,
    quality: 0.9,
    resize: false,
    maxDimension: 1200,
  });

  const {
    convertPdf,
    convertedImages,
    isConverting,
    error,
    conversionProgress,
    clearImages
  } = usePdfConverter();

  // Cleanup when the file changes or component unmounts
  useEffect(() => {
    return () => clearImages();
  }, [pdfFile, clearImages]);

  const handleFileChange = useCallback((file: File | null) => {
    setPdfFile(file);
    if (!file) clearImages();
  }, [clearImages]);

  const handleSettingsChange = useCallback((newSettings: Partial<ConversionSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const handleConvert = useCallback(() => {
    if (pdfFile) {
      convertPdf(pdfFile, settings);
    }
  }, [pdfFile, settings, convertPdf]);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200 font-sans p-4 sm:p-6 lg:p-10 selection:bg-indigo-500 selection:text-white">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-16 animate-fade-in">
          <h1 className="text-5xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-indigo-500 mb-6 tracking-tight">
            PDF to Image HD
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto font-light leading-relaxed">
            Lossless PDF page extraction. Process multi-page documents into high-resolution images entirely in your browser.
          </p>
        </header>

        <main className="space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Sidebar Controls */}
            <div className="lg:col-span-4 space-y-8 sticky top-10">
              <FileUpload onFileChange={handleFileChange} selectedFile={pdfFile} />
              
              {pdfFile && (
                <div className="animate-slide-up space-y-8">
                  <SettingsPanel
                    settings={settings}
                    onSettingsChange={handleSettingsChange}
                    dpiOptions={DPI_OPTIONS}
                    isConverting={isConverting}
                  />

                  <div className="bg-gray-900/50 rounded-2xl shadow-2xl p-6 border border-indigo-500/20 backdrop-blur-sm">
                    <button
                      onClick={handleConvert}
                      disabled={isConverting || !pdfFile}
                      className={`w-full font-black py-5 px-6 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50 transition-all duration-500 text-xl shadow-2xl transform active:scale-95 ${
                        isConverting 
                        ? 'bg-gray-800 cursor-wait text-gray-500' 
                        : 'bg-gradient-to-tr from-indigo-600 to-violet-600 text-white hover:shadow-indigo-500/40 hover:scale-[1.02]'
                      }`}
                    >
                      {isConverting ? (
                        <span className="flex items-center justify-center">
                          <span className="mr-3 animate-spin inline-block w-6 h-6 border-2 border-white/20 border-t-white rounded-full"></span>
                          Processing...
                        </span>
                      ) : 'Generate Images'}
                    </button>
                    {isConverting && (
                       <div className="mt-4 text-center">
                         <p className="text-sm text-indigo-400 font-semibold animate-pulse">
                           {conversionProgress}
                         </p>
                       </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Main Content Area */}
            <div className="lg:col-span-8 min-h-[600px]">
              {error && (
                <div className="mb-8 bg-red-950/30 border-2 border-red-500/30 text-red-200 px-8 py-6 rounded-2xl flex items-start space-x-4 animate-shake" role="alert">
                  <div className="p-2 bg-red-500/20 rounded-lg">
                    <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <strong className="text-lg font-bold block mb-1">Conversion Failed</strong>
                    <span className="text-sm opacity-80 leading-relaxed">{error}</span>
                    <button onClick={() => window.location.reload()} className="mt-4 text-xs font-bold uppercase tracking-widest text-red-400 hover:text-red-300">Try refreshing</button>
                  </div>
                </div>
              )}

              {convertedImages.length > 0 ? (
                <ImageGrid images={convertedImages} format={settings.format} />
              ) : !pdfFile ? (
                <div className="h-full border-2 border-dashed border-gray-800 rounded-3xl flex flex-col items-center justify-center text-gray-600 p-12 text-center group transition-colors hover:border-indigo-500/20">
                  <div className="w-24 h-24 bg-gray-900 rounded-3xl flex items-center justify-center mb-8 shadow-inner group-hover:bg-indigo-950/20 transition-colors">
                    <svg className="w-12 h-12 text-gray-700 group-hover:text-indigo-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-400 mb-3 tracking-tight">Workbench Ready</h3>
                  <p className="max-w-sm text-lg font-light">Upload your document to begin high-fidelity page extraction.</p>
                </div>
              ) : isConverting && convertedImages.length === 0 ? (
                 <div className="h-full bg-gray-900/20 border border-gray-800 rounded-3xl flex flex-col items-center justify-center p-12 shadow-inner">
                   <Spinner />
                   <p className="mt-8 text-indigo-400 font-bold tracking-widest uppercase text-xs animate-pulse">{conversionProgress}</p>
                 </div>
              ) : null}
            </div>
          </div>
        </main>

        <footer className="mt-32 pt-10 border-t border-gray-900 flex flex-col sm:flex-row justify-between items-center text-gray-500 text-xs tracking-widest uppercase font-medium">
          <p className="mb-4 sm:mb-0">100% Browser-Based • Privacy Secured</p>
          <p>© {new Date().getFullYear()} PDF to Image HD</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
