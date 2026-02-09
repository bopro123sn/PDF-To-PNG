
import { useState, useCallback, useRef } from 'react';
import { ConversionSettings, ConvertedImage } from '../types';

// Let TypeScript know that pdfjsLib is available globally from the CDN
declare const pdfjsLib: any;

// Browser-specific limits for canvas (Approximate safe values for most browsers)
const MAX_CANVAS_DIMENSION = 16384; 
const MAX_CANVAS_AREA = 16777216 * 4; // ~67 megapixels

export const usePdfConverter = () => {
  const [convertedImages, setConvertedImages] = useState<ConvertedImage[]>([]);
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [conversionProgress, setConversionProgress] = useState<string>('');
  
  // Track URLs for cleanup
  const urlsRef = useRef<string[]>([]);

  const cleanup = useCallback(() => {
    urlsRef.current.forEach(url => URL.revokeObjectURL(url));
    urlsRef.current = [];
    setConvertedImages([]);
  }, []);

  const convertPdf = useCallback(async (file: File, settings: ConversionSettings) => {
    setIsConverting(true);
    setError(null);
    cleanup();
    setConversionProgress('Initializing PDF engine...');

    const reader = new FileReader();

    reader.onload = async (e) => {
      if (!e.target?.result) {
        setError('Failed to read the file.');
        setIsConverting(false);
        return;
      }

      try {
        const typedArray = new Uint8Array(e.target.result as ArrayBuffer);
        const loadingTask = pdfjsLib.getDocument({ 
          data: typedArray,
          // Disable font faces if they cause rendering issues in some browsers
          disableFontFace: false,
          verbosity: 0
        });
        
        const pdf = await loadingTask.promise;
        const numPages = pdf.numPages;

        for (let i = 1; i <= numPages; i++) {
          setConversionProgress(`Processing page ${i} of ${numPages}...`);
          const page = await pdf.getPage(i);
          
          // PDF.js base unit is 72 DPI. Calculate scale to achieve target DPI.
          let scale = settings.dpi / 72;
          let viewport = page.getViewport({ scale });

          // Safety Check: Cap canvas size to prevent browser crashes or Blob failures
          if (viewport.width > MAX_CANVAS_DIMENSION || viewport.height > MAX_CANVAS_DIMENSION || (viewport.width * viewport.height) > MAX_CANVAS_AREA) {
            const reductionFactor = Math.min(
              MAX_CANVAS_DIMENSION / viewport.width,
              MAX_CANVAS_DIMENSION / viewport.height,
              Math.sqrt(MAX_CANVAS_AREA / (viewport.width * viewport.height))
            );
            scale = scale * reductionFactor;
            viewport = page.getViewport({ scale });
            console.warn(`Resolution reduced for page ${i} to fit browser canvas limits.`);
          }

          const canvas = document.createElement('canvas');
          // Important: Some browsers fail to create large canvases. Check for width/height validity.
          if (viewport.width <= 0 || viewport.height <= 0) {
            throw new Error(`Invalid page dimensions for page ${i}`);
          }

          canvas.height = viewport.height;
          canvas.width = viewport.width;

          const context = canvas.getContext('2d', { 
            alpha: settings.format === 'image/png',
            willReadFrequently: false 
          });
          
          if (!context) throw new Error(`Could not get 2D context for page ${i}. The requested resolution might be too high for your browser memory.`);

          // Fill background for JPEGs or transparent PDFs to ensure they aren't black
          context.fillStyle = 'white';
          context.fillRect(0, 0, canvas.width, canvas.height);

          // Render PDF page to canvas
          const renderTask = page.render({
            canvasContext: context,
            viewport: viewport,
          });
          
          await renderTask.promise;
          
          let finalCanvas = canvas;

          // Handle Resize if requested
          if (settings.resize && settings.maxDimension > 0) {
            const largerDimension = Math.max(canvas.width, canvas.height);
            if (largerDimension > settings.maxDimension) {
              const scaleFactor = settings.maxDimension / largerDimension;
              const newWidth = Math.floor(canvas.width * scaleFactor);
              const newHeight = Math.floor(canvas.height * scaleFactor);

              const resizeCanvas = document.createElement('canvas');
              resizeCanvas.width = newWidth;
              resizeCanvas.height = newHeight;
              const resizeContext = resizeCanvas.getContext('2d');
              if (resizeContext) {
                resizeContext.imageSmoothingEnabled = true;
                resizeContext.imageSmoothingQuality = 'high';
                resizeContext.drawImage(canvas, 0, 0, newWidth, newHeight);
                finalCanvas = resizeCanvas;
              }
            }
          }

          // Convert to Blob instead of DataURL for memory efficiency
          // Using a promise-wrapped toBlob to ensure we can await it
          const blob: Blob = await new Promise((resolve, reject) => {
            try {
              finalCanvas.toBlob(
                (b) => {
                  if (b) {
                    resolve(b);
                  } else {
                    reject(new Error(`Failed to generate ${settings.format.split('/')[1].toUpperCase()} image. This usually happens when the resolution is set too high for your browser's memory limits.`));
                  }
                },
                settings.format,
                settings.format === 'image/jpeg' ? settings.quality : undefined
              );
            } catch (blobErr) {
              reject(blobErr);
            }
          });

          const url = URL.createObjectURL(blob);
          urlsRef.current.push(url);

          setConvertedImages(prev => [...prev, {
            url,
            pageNumber: i,
            blob
          }]);
        }

        setConversionProgress('Finished successfully!');
      } catch (err: any) {
        console.error('Conversion Error:', err);
        setError(err?.message || 'Error: Failed to process PDF. Try lowering the DPI or checking if the PDF is password protected.');
      } finally {
        setIsConverting(false);
        setConversionProgress('');
      }
    };

    reader.onerror = () => {
      setError('File reader error. Could not access the PDF data.');
      setIsConverting(false);
    };

    reader.readAsArrayBuffer(file);
  }, [cleanup]);

  return { 
    convertPdf, 
    convertedImages, 
    isConverting, 
    error, 
    conversionProgress,
    clearImages: cleanup
  };
};
