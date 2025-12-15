import React from 'react';

const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizeClass = `spinner-${size}`;
  
  return (
    <div className={`spinner ${sizeClass} ${className}`}></div>
  );
};

export default LoadingSpinner;