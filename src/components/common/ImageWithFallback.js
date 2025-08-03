import React, { useState } from 'react';

const ImageWithFallback = ({ 
  src, 
  alt, 
  className = '', 
  fallbackIcon = '🖼️', 
  fallbackText = '', 
  ...props 
}) => {
  const [hasError, setHasError] = useState(false);

  const handleError = (e) => {
    setHasError(true);
    e.target.style.display = 'none';
  };

  if (hasError) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
        <div className="text-center">
          <div className="text-4xl mb-2">{fallbackIcon}</div>
          {fallbackText && (
            <div className="text-sm text-gray-600 font-medium">{fallbackText}</div>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={handleError}
      {...props}
    />
  );
};

export default ImageWithFallback; 