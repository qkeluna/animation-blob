import React, { useState, useEffect } from 'react';

const VoiceBlobAnimation = ({ 
  isActive = false, 
  audioLevel = 0, 
  size = 300,
  color = '#6366f1' 
}) => {
  const [points, setPoints] = useState([]);
  const [rotation, setRotation] = useState(0);

  // Configuration
  const config = {
    numPoints: 12,
    baseRadius: size * 0.25,
    maxVariance: 30
  };

  // Generate points using the working repo approach
  const generatePoints = () => {
    const numPoints = config.numPoints;
    // Use audio level to influence radius and variance
    const radius = isActive ? config.baseRadius + audioLevel * 40 : config.baseRadius;
    const variance = isActive ? config.maxVariance * (1 + audioLevel * 2) : config.maxVariance * 0.3;
    
    const newPoints = [];

    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * 2 * Math.PI;
      const randomVariance = isActive ? Math.random() * variance - variance/2 : 0;
      const x = Math.cos(angle) * (radius + randomVariance);
      const y = Math.sin(angle) * (radius + randomVariance);
      newPoints.push([x, y]);
    }

    setPoints(newPoints);
  };

  // Create smooth path using cubic bezier curves (from working repo)
  const createPath = (points) => {
    if (points.length === 0) return '';
    
    const pathData = points.length > 0
      ? `M ${points[0][0]},${points[0][1]} ` +
        points.map((point, i) => {
          const nextPoint = points[(i + 1) % points.length];
          const controlPoint1 = [
            (point[0] + nextPoint[0]) / 2 - (nextPoint[1] - point[1]) / 8,
            (point[1] + nextPoint[1]) / 2 + (nextPoint[0] - point[0]) / 8
          ];
          const controlPoint2 = [
            (point[0] + nextPoint[0]) / 2 + (nextPoint[1] - point[1]) / 8,
            (point[1] + nextPoint[1]) / 2 - (nextPoint[0] - point[0]) / 8
          ];
          return `C ${controlPoint1[0]},${controlPoint1[1]} ${controlPoint2[0]},${controlPoint2[1]} ${nextPoint[0]},${nextPoint[1]}`;
        }).join(' ') + ' Z'
      : '';
    
    return pathData;
  };

  // Animation using interval approach (like working repo)
  useEffect(() => {
    const interval = setInterval(() => {
      generatePoints();
      setRotation(prev => (prev + 1) % 360);
    }, 50); // 50ms intervals like the working repo

    // Generate initial points
    generatePoints();

    return () => clearInterval(interval);
  }, [isActive, audioLevel]);

  // Get the path data for rendering
  const pathData = createPath(points);

  return (
    <div className="voice-blob-container" style={{ position: 'relative' }}>
      <svg
        width={size}
        height={size}
        viewBox={`-${size/2} -${size/2} ${size} ${size}`}
        style={{
          filter: isActive ? 'drop-shadow(0 0 20px rgba(99, 102, 241, 0.5))' : 'none',
          transition: 'filter 0.3s ease',
          transform: `rotate(${rotation}deg)`,
          transformOrigin: 'center'
        }}
      >
        <defs>
          <linearGradient id="blobGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/> 
            </feMerge>
          </filter>
        </defs>
        <path
          d={pathData}
          fill="url(#blobGradient)"
          fillOpacity={isActive ? "0.8" : "0.4"}
          filter="url(#glow)"
          style={{
            transition: 'fill-opacity 0.3s ease'
          }}
        />
      </svg>
      
      {/* Voice chat indicator */}
      {isActive && (
        <div
          className="voice-indicator"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            pointerEvents: 'none'
          }}
        >
          🎤
        </div>
      )}
    </div>
  );
};

export default VoiceBlobAnimation;