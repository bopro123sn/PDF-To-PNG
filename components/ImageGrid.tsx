
import React from 'react';
import { ImageFormat, ConvertedImage } from '../types';
import { DownloadIcon } from './icons/DownloadIcon';

interface ImageGridProps {
  images: ConvertedImage[];
  format: ImageFormat;
}

const ImageGrid: React.FC<ImageGridProps> = ({ images, format }) => {
  const fileExtension = format === ImageFormat.JPEG ? 'jpg' : 'png';

  return (
    <div className="bg-gray-800/50 rounded-xl shadow-2xl p-6 border border-gray-700 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Processed Pages</h2>
        <span className="text-sm text-gray-400 bg-gray-700 px-3 py-1 rounded-full font-mono">
          {images.length} {images.length === 1 ? 'Page' : 'Pages'}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
        {images.map((img) => (
          <div 
            key={img.pageNumber} 
            className="group relative rounded-lg overflow-hidden border-2 border-gray-700 hover:border-indigo-500 transition-all duration-300 shadow-lg bg-gray-900 flex flex-col"
          >
            <div className="relative w-full aspect-[3/4] bg-gray-950 flex items-center justify-center overflow-hidden">
              <img
                src={img.url}
                alt={`Page ${img.pageNumber}`}
                className="max-w-full max-h-full object-contain block transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
              />
              
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-gray-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-4 backdrop-blur-[2px]">
                <a
                  href={img.url}
                  download={`page_${img.pageNumber}.${fileExtension}`}
                  className="w-full inline-flex items-center justify-center px-4 py-3 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all transform hover:scale-105"
                >
                  <DownloadIcon />
                  <span className="ml-2 uppercase tracking-widest">Download HD</span>
                </a>
              </div>
            </div>
            
            <div className="p-3 bg-gray-800/80 border-t border-gray-700 flex justify-between items-center">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Page {img.pageNumber}</span>
              <span className="text-[10px] text-gray-500 uppercase">{(img.blob.size / 1024 / 1024).toFixed(2)} MB</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageGrid;
