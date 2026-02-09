
export enum ImageFormat {
  PNG = 'image/png',
  JPEG = 'image/jpeg',
}

export interface ConversionSettings {
  format: ImageFormat;
  dpi: number;
  quality: number;
  resize: boolean;
  maxDimension: number;
}

export interface DpiOption {
  value: number;
  label: string;
}

export interface ConvertedImage {
  url: string;
  pageNumber: number;
  blob: Blob;
}
