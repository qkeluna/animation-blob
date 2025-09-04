import React, { useState, useEffect } from 'react';

const VoiceBlobAnimationV3 = ({ 
  isActive = false, 
  audioLevel = 0, 
  size = 300,
  color = '#6366f1' 
}) => {
  const [rotation, setRotation] = useState(0);
  const [pulsePhase, setPulsePhase] = useState(0);
  const [shapeIndex, setShapeIndex] = useState(0);

  // Geometric shapes configuration
  const shapes = [
    { sides: 3, name: 'triangle' },    // Triangle
    { sides: 4, name: 'square' },      // Square
    { sides: 5, name: 'pentagon' },    // Pentagon
    { sides: 6, name: 'hexagon' },     // Hexagon
    { sides: 8, name: 'octagon' },     // Octagon
    { sides: 12, name: 'dodecagon' }   // Dodecagon
  ];

  // Generate points for polygon shapes
  const generatePolygonPoints = (sides, radius, centerX = 0, centerY = 0, rotation = 0) => {
    const points = [];
    const angleStep = (Math.PI * 2) / sides;
    
    for (let i = 0; i < sides; i++) {
      const angle = i * angleStep + rotation;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      points.push([x, y]);
    }
    
    return points;
  };

  // Generate nested geometric patterns
  const generateGeometricPattern = () => {
    const patterns = [];
    const baseRadius = size * 0.15;
    const audioInfluence = isActive ? audioLevel * 50 : 0;
    
    // Create multiple layers of geometric shapes
    for (let layer = 0; layer < 3; layer++) {
      const currentShape = shapes[(shapeIndex + layer) % shapes.length];
      const radius = baseRadius + (layer * 20) + audioInfluence * (layer + 1);
      const rotation = (pulsePhase + layer * 0.5) * Math.PI / 180;
      
      const points = generatePolygonPoints(
        currentShape.sides, 
        radius, 
        0, 
        0, 
        rotation
      );
      
      patterns.push({
        points,
        opacity: 0.3 + (layer * 0.2) + (isActive ? audioLevel * 0.4 : 0),
        strokeWidth: 2 + layer,
        layer
      });
    }
    
    return patterns;
  };

  // Generate star shapes for accent
  const generateStarPoints = (outerRadius, innerRadius, points = 5) => {
    const starPoints = [];
    const angleStep = Math.PI / points;
    
    for (let i = 0; i < points * 2; i++) {
      const angle = i * angleStep + rotation * Math.PI / 180;
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      starPoints.push([x, y]);
    }
    
    return starPoints;
  };

  // Convert points array to SVG path
  const pointsToPath = (points) => {
    if (points.length === 0) return '';
    return `M ${points[0][0]},${points[0][1]} ` + 
           points.slice(1).map(point => `L ${point[0]},${point[1]}`).join(' ') + 
           ' Z';
  };

  // Animation loop
  useEffect(() => {
    const interval = setInterval(() => {
      setRotation(prev => (prev + 1) % 360);
      setPulsePhase(prev => (prev + 2) % 360);
      
      // Change shape every 3 seconds when active
      if (isActive && Math.random() < 0.01) {
        setShapeIndex(prev => (prev + 1) % shapes.length);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [isActive, shapes.length]);

  const patterns = generateGeometricPattern();
  const starPoints = generateStarPoints(
    size * 0.1 + (isActive ? audioLevel * 20 : 0), 
    size * 0.05 + (isActive ? audioLevel * 10 : 0)
  );

  return (
    <div className="geometric-blob-container" style={{ position: 'relative' }}>
      <svg
        width={size}
        height={size}
        viewBox={`-${size/2} -${size/2} ${size} ${size}`}
        style={{
          filter: isActive ? 'drop-shadow(0 0 20px rgba(99, 102, 241, 0.6))' : 'none',
          transition: 'filter 0.3s ease'
        }}
      >
        <defs>
          {/* Geometric gradient */}
          <linearGradient id="geometricGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff6b6b" />
            <stop offset="25%" stopColor="#4ecdc4" />
            <stop offset="50%" stopColor="#45b7d1" />
            <stop offset="75%" stopColor="#96ceb4" />
            <stop offset="100%" stopColor="#feca57" />
          </linearGradient>
          
          {/* Radial gradient for center */}
          <radialGradient id="centerGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
            <stop offset="100%" stopColor={color} stopOpacity="0.2" />
          </radialGradient>
          
          {/* Geometric patterns filter */}
          <filter id="geometricGlow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/> 
            </feMerge>
          </filter>
        </defs>

        {/* Background circle */}
        <circle
          cx="0"
          cy="0"
          r={size * 0.2 + (isActive ? audioLevel * 30 : 0)}
          fill="url(#centerGradient)"
          opacity="0.3"
        />

        {/* Geometric patterns */}
        {patterns.map((pattern, index) => (
          <g key={index}>
            {/* Filled shape */}
            <path
              d={pointsToPath(pattern.points)}
              fill="url(#geometricGradient)"
              fillOpacity={pattern.opacity * 0.3}
              filter="url(#geometricGlow)"
              transform={`rotate(${rotation + index * 30})`}
            />
            
            {/* Stroke outline */}
            <path
              d={pointsToPath(pattern.points)}
              fill="none"
              stroke="url(#geometricGradient)"
              strokeWidth={pattern.strokeWidth}
              strokeOpacity={pattern.opacity}
              filter="url(#geometricGlow)"
              transform={`rotate(${rotation + index * 30})`}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Central star accent */}
        <path
          d={pointsToPath(starPoints)}
          fill={color}
          fillOpacity={isActive ? 0.6 + audioLevel * 0.4 : 0.3}
          stroke={color}
          strokeWidth="1"
          filter="url(#geometricGlow)"
          transform={`rotate(${-rotation * 2})`}
        />

        {/* Animated dots at vertices */}
        {patterns[0] && patterns[0].points.map((point, index) => (
          <circle
            key={index}
            cx={point[0]}
            cy={point[1]}
            r={3 + (isActive ? audioLevel * 5 : 0)}
            fill="#ffffff"
            opacity={0.8}
            transform={`rotate(${rotation})`}
          >
            <animate
              attributeName="r"
              values={`${3 + (isActive ? audioLevel * 5 : 0)};${6 + (isActive ? audioLevel * 8 : 0)};${3 + (isActive ? audioLevel * 5 : 0)}`}
              dur="2s"
              repeatCount="indefinite"
            />
          </circle>
        ))}
      </svg>
      
      {/* Geometric info display */}
      {isActive && (
        <div
          style={{
            position: 'absolute',
            bottom: '-40px',
            left: '50%',
            transform: 'translateX(-50%)',
            color: 'white',
            fontSize: '12px',
            opacity: 0.7,
            textAlign: 'center'
          }}
        >
          {shapes[shapeIndex].name}
        </div>
      )}
    </div>
  );
};

export default VoiceBlobAnimationV3;