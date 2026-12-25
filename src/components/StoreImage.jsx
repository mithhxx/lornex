import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { resolveImageUrl } from '../utils/imageUrl';

export default function StoreImage({ src, alt = '', className = '', ...props }) {
  const [failedSrc, setFailedSrc] = useState('');
  const failed = !src || failedSrc === src;

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-900 text-slate-500 ${className}`}
        role="img"
        aria-label={alt || 'Image unavailable'}
      >
        <ImageOff className="h-8 w-8 max-h-1/3 max-w-1/3" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      {...props}
      src={resolveImageUrl(src)}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
