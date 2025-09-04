import React, { useState, useEffect } from 'react';

const VoiceBlobAnimationV2 = ({ 
  isActive = false, 
  audioLevel = 0, 
  size = 300,
  color = '#6366f1' 
}) => {
  const [points, setPoints] = useState([]);
  const [time, setTime] = useState(0);
  const [gradientRotation, setGradientRotation] = useState(0);

  // Generate smooth blob points using sinusoidal waves
  const generatePoints = () => {
    const count = 8; // 8-point blob for smoother curves
    const angleStep = (2 * Math.PI) / count;
    const newPoints = [];
    const baseRadius = size * 0.25;
    
    for (let i = 0; i < count; i++) {
      const angle = i * angleStep;
      
      // Complex sinusoidal variation for organic movement
      let radius;
      if (isActive) {
        // More dynamic movement when active with audio influence
        radius = baseRadius + 
          Math.sin(time + i * 0.5) * (15 + audioLevel * 20) + 
          Math.cos(time * 1.5 + i) * (12 + audioLevel * 15) +
          Math.sin(time * 0.8 + i * 1.2) * (8 + audioLevel * 10);
      } else {
        // Gentle movement when inactive
        radius = baseRadius + 
          Math.sin(time + i * 0.7) * 10 + 
          Math.cos(time * 0.6 + i * 0.3) * 6;
      }

      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      newPoints.push([x, y]);
    }

    setPoints(newPoints);
  };

  // Create smooth blob path using Bézier curves
  const createBlobPath = () => {
    if (points.length === 0) return '';

    let path = `M ${points[0][0]},${points[0][1]} `;

    for (let i = 0; i < points.length; i++) {
      const current = points[i];
      const next = points[(i + 1) % points.length];
      const prev = points[(i - 1 + points.length) % points.length];

      // Calculate control points for smooth Bézier curves
      const cp1x = current[0] + (next[0] - prev[0]) * 0.15;
      const cp1y = current[1] + (next[1] - prev[1]) * 0.15;
      const cp2x = next[0] - (next[0] - current[0]) * 0.15;
      const cp2y = next[1] - (next[1] - current[1]) * 0.15;

      path += `C ${cp1x},${cp1y} ${cp2x},${cp2y} ${next[0]},${next[1]} `;
    }

    return path + 'Z';
  };

  // Animation loop
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(prev => prev + 0.05);
      setGradientRotation(prev => (prev + 0.5) % 360);
      generatePoints();
    }, 50);

    // Generate initial points
    generatePoints();

    return () => clearInterval(interval);
  }, [isActive, audioLevel, time]);

  const blobPath = createBlobPath();

  // Generate dynamic gradient colors based on audio
  const getGradientColors = () => {
    if (isActive) {
      const intensity = audioLevel;
      return {
        color1: `hsl(${240 + intensity * 60}, 80%, ${60 + intensity * 20}%)`, // Blue to cyan
        color2: `hsl(${280 + intensity * 40}, 85%, ${65 + intensity * 15}%)`, // Purple to magenta
        color3: `hsl(${320 + intensity * 30}, 90%, ${70 + intensity * 10}%)`, // Pink to red
      };
    } else {
      return {
        color1: '#667eea', // Soft blue
        color2: '#764ba2', // Purple
        color3: '#f093fb', // Light pink
      };
    }
  };

  const gradientColors = getGradientColors();

  return (
    <div className="modern-blob-container" style={{ position: 'relative' }}>
      <svg
        width={size}
        height={size}
        viewBox={`-${size/2} -${size/2} ${size} ${size}`}
        style={{
          filter: isActive 
            ? `drop-shadow(0 0 ${20 + audioLevel * 30}px rgba(102, 126, 234, 0.6)) saturate(${1 + audioLevel})` 
            : 'drop-shadow(0 0 15px rgba(102, 126, 234, 0.3))',
          transition: 'filter 0.3s ease'
        }}
      >
        <defs>
          {/* Modern gradient with multiple stops */}
          <linearGradient 
            id="modernGradient" 
            x1="0%" 
            y1="0%" 
            x2="100%" 
            y2="100%"
            gradientTransform={`rotate(${gradientRotation})`}
          >
            <stop offset="0%" stopColor={gradientColors.color1} stopOpacity="0.9" />
            <stop offset="35%" stopColor={gradientColors.color2} stopOpacity="0.8" />
            <stop offset="70%" stopColor={gradientColors.color3} stopOpacity="0.7" />
            <stop offset="100%" stopColor={gradientColors.color1} stopOpacity="0.6" />
          </linearGradient>

          {/* Radial gradient for depth */}
          <radialGradient 
            id="depthGradient" 
            cx="30%" 
            cy="30%" 
            r="70%"
          >
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.3)" />
            <stop offset="50%" stopColor="rgba(255, 255, 255, 0.1)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0.1)" />
          </radialGradient>

          {/* Animated gradient for border */}
          <linearGradient 
            id="borderGradient" 
            x1="0%" 
            y1="0%" 
            x2="100%" 
            y2="100%"
            gradientTransform={`rotate(${-gradientRotation})`}
          >
            <stop offset="0%" stopColor={gradientColors.color3} />
            <stop offset="50%" stopColor={gradientColors.color1} />
            <stop offset="100%" stopColor={gradientColors.color2} />
          </linearGradient>

          {/* Modern glow filter */}
          <filter id="modernGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={3 + audioLevel * 5} result="coloredBlur"/>
            <feFlood floodColor={gradientColors.color2} floodOpacity={0.3 + audioLevel * 0.4}/>
            <feComposite in="SourceGraphic" in2="coloredBlur" operator="over"/>
          </filter>

          {/* Subtle inner shadow */}
          <filter id="innerShadow">
            <feOffset dx="2" dy="2"/>
            <feGaussianBlur stdDeviation="3" result="offset-blur"/>
            <feFlood floodColor="#000000" floodOpacity="0.1"/>
            <feComposite in2="offset-blur" operator="in"/>
            <feComposite in2="SourceGraphic" operator="over"/>
          </filter>
        </defs>

        {/* Background blur layer for depth */}
        <path
          d={blobPath}
          fill={gradientColors.color1}
          fillOpacity="0.2"
          filter="url(#modernGlow)"
          transform={`scale(${1.1 + audioLevel * 0.1}) rotate(${gradientRotation * 0.5})`}
        />

        {/* Main blob with gradient */}
        <path
          d={blobPath}
          fill="url(#modernGradient)"
          stroke="url(#borderGradient)"
          strokeWidth={2 + audioLevel * 2}
          strokeOpacity={0.6 + audioLevel * 0.3}
          filter="url(#innerShadow)"
          style={{
            transition: 'stroke-width 0.3s ease'
          }}
        />

        {/* Highlight overlay */}
        <path
          d={blobPath}
          fill="url(#depthGradient)"
          opacity={0.4 + audioLevel * 0.3}
        />

        {/* Central glow dot */}
        <circle
          cx="0"
          cy="0"
          r={8 + audioLevel * 12}
          fill="rgba(255, 255, 255, 0.8)"
          filter="url(#modernGlow)"
          opacity={isActive ? 0.7 + audioLevel * 0.3 : 0.3}
          style={{
            transition: 'all 0.3s ease'
          }}
        />

        {/* Animated particles */}
        {isActive && Array.from({ length: 5 }, (_, i) => (
          <circle
            key={i}
            cx={Math.cos(time + i * 1.2) * (30 + audioLevel * 20)}
            cy={Math.sin(time + i * 1.2) * (30 + audioLevel * 20)}
            r={2 + audioLevel * 3}
            fill={gradientColors.color3}
            opacity={0.6 + Math.sin(time * 2 + i) * 0.3}
          >
            <animate
              attributeName="r"
              values={`${2 + audioLevel * 3};${5 + audioLevel * 6};${2 + audioLevel * 3}`}
              dur="2s"
              repeatCount="indefinite"
            />
          </circle>
        ))}
      </svg>
      
      {/* Modern status indicator */}
      {isActive && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            background: `linear-gradient(45deg, ${gradientColors.color1}, ${gradientColors.color2})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            boxShadow: '0 0 20px rgba(0, 0, 0, 0.3)',
            opacity: 0.9
          }}
        >
          🎵
        </div>
      )}
    </div>
  );
};

export default VoiceBlobAnimationV2;