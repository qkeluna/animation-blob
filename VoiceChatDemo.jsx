import React, { useState, useEffect, useRef } from 'react';
import VoiceBlobAnimation from './VoiceBlobAnimation';
import VoiceBlobAnimationV2 from './VoiceBlobAnimationV2';
import VoiceBlobAnimationV3 from './VoiceBlobAnimationV3';

const VoiceChatDemo = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [audioFile, setAudioFile] = useState(null);
  const [audioMode, setAudioMode] = useState('microphone'); // 'microphone' or 'file'
  const [animationStyle, setAnimationStyle] = useState('v1'); // 'v1' or 'v3'
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const audioElementRef = useRef(null);
  const sourceRef = useRef(null);

  // Initialize audio context and analyzer for microphone
  const initializeMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      
      analyserRef.current.fftSize = 256;
      
      setConnectionStatus('connected');
      startAudioAnalysis();
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      setConnectionStatus('error');
    }
  };

  // Initialize audio context and analyzer for file
  const initializeAudioFile = async (file) => {
    try {
      // Create audio element
      const audio = new Audio();
      const url = URL.createObjectURL(file);
      audio.src = url;
      audioElementRef.current = audio;
      
      // Create audio context and analyzer
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      
      // Connect audio element to analyzer
      const source = audioContextRef.current.createMediaElementSource(audio);
      source.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);
      sourceRef.current = source;
      
      analyserRef.current.fftSize = 256;
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      // Set up audio event listeners
      audio.addEventListener('loadedmetadata', () => {
        setDuration(audio.duration);
      });
      
      audio.addEventListener('timeupdate', () => {
        setCurrentTime(audio.currentTime);
      });
      
      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        setAudioLevel(0);
      });
      
      setConnectionStatus('file-loaded');
      
    } catch (error) {
      console.error('Error initializing audio file:', error);
      setConnectionStatus('error');
    }
  };

  // Start audio analysis loop
  const startAudioAnalysis = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    const analyzeAudio = () => {
      if (analyserRef.current && (isRecording || isPlaying)) {
        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyserRef.current.getByteFrequencyData(dataArray);
        
        // Calculate average volume with enhanced sensitivity for music
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        
        // More aggressive normalization for music visualization
        const normalizedLevel = Math.min((average / 64), 1); // Even more sensitive
        
        // Debug logging (remove in production)
        if (Math.random() < 0.01) { // Log occasionally
          console.log('Audio analysis:', { average, normalizedLevel, isPlaying, isRecording });
        }
        
        setAudioLevel(normalizedLevel);
      } else {
        setAudioLevel(0);
      }
      
      animationFrameRef.current = requestAnimationFrame(analyzeAudio);
    };
    
    analyzeAudio();
  };

  // Handle file upload
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('audio/')) {
      setAudioFile(file);
      setAudioMode('file');
      setConnectionStatus('loading');
      await initializeAudioFile(file);
    }
  };

  // Start/stop recording (microphone mode)
  const toggleRecording = async () => {
    if (!isRecording) {
      await initializeMicrophone();
      setIsRecording(true);
    } else {
      setIsRecording(false);
      setAudioLevel(0);
      stopAudio();
    }
  };

  // Play/pause file
  const togglePlayback = async () => {
    if (!audioElementRef.current) return;
    
    if (isPlaying) {
      audioElementRef.current.pause();
      setIsPlaying(false);
      setAudioLevel(0);
    } else {
      try {
        // Resume audio context if needed
        if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
          await audioContextRef.current.resume();
        }
        
        await audioElementRef.current.play();
        setIsPlaying(true);
        
        // Restart the audio analysis loop
        startAudioAnalysis();
      } catch (error) {
        console.error('Error playing audio:', error);
      }
    }
  };

  // Stop all audio and cleanup
  const stopAudio = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current.currentTime = 0;
    }
    
    setConnectionStatus('disconnected');
    setIsPlaying(false);
    setIsRecording(false);
    setAudioLevel(0);
  };

  // Seek to position in audio
  const seekAudio = (event) => {
    if (!audioElementRef.current || !duration) return;
    
    const rect = event.target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * duration;
    
    audioElementRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Handle playing state changes
  useEffect(() => {
    if (isPlaying && audioMode === 'file') {
      startAudioAnalysis();
    } else if (!isPlaying && !isRecording) {
      setAudioLevel(0);
    }
  }, [isPlaying, isRecording, audioMode]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return '#10b981';
      case 'file-loaded': return '#3b82f6';
      case 'loading': return '#f59e0b';
      case 'error': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Microphone Connected';
      case 'file-loaded': return 'Audio File Loaded';
      case 'loading': return 'Loading Audio File...';
      case 'error': return 'Error loading audio';
      default: return 'Ready';
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#0f172a',
      color: 'white',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '20px'
    }}>
      <h1 style={{ marginBottom: '40px', fontSize: '2rem', fontWeight: 'bold' }}>
        Audio Blob Animation
      </h1>
      
      {/* Mode Selectors */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '30px' }}>
        
        {/* Audio Mode Selector */}
        <div style={{
          display: 'flex',
          gap: '10px',
          padding: '5px',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '25px'
        }}>
          <button
            onClick={() => setAudioMode('microphone')}
            style={{
              padding: '10px 20px',
              backgroundColor: audioMode === 'microphone' ? '#6366f1' : 'transparent',
              color: 'white',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            🎤 Microphone
          </button>
          <button
            onClick={() => setAudioMode('file')}
            style={{
              padding: '10px 20px',
              backgroundColor: audioMode === 'file' ? '#6366f1' : 'transparent',
              color: 'white',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            📁 Audio File
          </button>
        </div>

        {/* Animation Style Selector */}
        <div style={{
          display: 'flex',
          gap: '8px',
          padding: '5px',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '25px',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          <button
            onClick={() => setAnimationStyle('v1')}
            style={{
              padding: '8px 16px',
              backgroundColor: animationStyle === 'v1' ? '#8b5cf6' : 'transparent',
              color: 'white',
              border: 'none',
              borderRadius: '18px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              fontSize: '12px',
              fontWeight: animationStyle === 'v1' ? 'bold' : 'normal'
            }}
          >
            🌊 Organic
          </button>
          <button
            onClick={() => setAnimationStyle('v2')}
            style={{
              padding: '8px 16px',
              backgroundColor: animationStyle === 'v2' ? '#8b5cf6' : 'transparent',
              color: 'white',
              border: 'none',
              borderRadius: '18px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              fontSize: '12px',
              fontWeight: animationStyle === 'v2' ? 'bold' : 'normal'
            }}
          >
            🎨 Modern
          </button>
          <button
            onClick={() => setAnimationStyle('v3')}
            style={{
              padding: '8px 16px',
              backgroundColor: animationStyle === 'v3' ? '#8b5cf6' : 'transparent',
              color: 'white',
              border: 'none',
              borderRadius: '18px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              fontSize: '12px',
              fontWeight: animationStyle === 'v3' ? 'bold' : 'normal'
            }}
          >
            ⬟ Geometric
          </button>
        </div>
      </div>

      {/* Main blob animation */}
      <div style={{ marginBottom: '40px' }}>
        {animationStyle === 'v1' && (
          <VoiceBlobAnimation
            isActive={isRecording || isPlaying}
            audioLevel={audioLevel}
            size={300}
            color={(isRecording || isPlaying) ? '#6366f1' : '#64748b'}
          />
        )}
        {animationStyle === 'v2' && (
          <VoiceBlobAnimationV2
            isActive={isRecording || isPlaying}
            audioLevel={audioLevel}
            size={300}
            color={(isRecording || isPlaying) ? '#6366f1' : '#64748b'}
          />
        )}
        {animationStyle === 'v3' && (
          <VoiceBlobAnimationV3
            isActive={isRecording || isPlaying}
            audioLevel={audioLevel}
            size={300}
            color={(isRecording || isPlaying) ? '#6366f1' : '#64748b'}
          />
        )}
      </div>
      
      {/* Controls */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
        width: '100%',
        maxWidth: '500px'
      }}>
        
        {/* Microphone Controls */}
        {audioMode === 'microphone' && (
          <button
            onClick={toggleRecording}
            style={{
              padding: '15px 30px',
              fontSize: '18px',
              fontWeight: 'bold',
              color: 'white',
              backgroundColor: isRecording ? '#ef4444' : '#10b981',
              border: 'none',
              borderRadius: '25px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
            }}
            onMouseOver={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
            }}
          >
            {isRecording ? '🛑 Stop Recording' : '🎤 Start Recording'}
          </button>
        )}

        {/* File Upload Controls */}
        {audioMode === 'file' && (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '15px',
            width: '100%'
          }}>
            {/* File Upload */}
            <label style={{
              padding: '15px 30px',
              fontSize: '18px',
              fontWeight: 'bold',
              color: 'white',
              backgroundColor: '#6366f1',
              border: 'none',
              borderRadius: '25px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
              display: 'inline-block'
            }}>
              📁 Choose Audio File
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </label>

            {/* Audio File Info */}
            {audioFile && (
              <div style={{
                padding: '10px 20px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '15px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '14px', opacity: 0.8 }}>
                  {audioFile.name}
                </div>
              </div>
            )}

            {/* Playback Controls */}
            {audioFile && connectionStatus === 'file-loaded' && (
              <>
                <button
                  onClick={togglePlayback}
                  style={{
                    padding: '15px 30px',
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: 'white',
                    backgroundColor: isPlaying ? '#ef4444' : '#10b981',
                    border: 'none',
                    borderRadius: '25px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
                  }}
                >
                  {isPlaying ? '⏸️ Pause' : '▶️ Play'}
                </button>

                {/* Progress Bar */}
                <div style={{
                  width: '100%',
                  padding: '15px 20px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '15px'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    fontSize: '12px',
                    opacity: 0.8
                  }}>
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                  <div
                    onClick={seekAudio}
                    style={{
                      width: '100%',
                      height: '8px',
                      backgroundColor: 'rgba(255, 255, 255, 0.2)',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                  >
                    <div style={{
                      width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                      height: '100%',
                      backgroundColor: '#6366f1',
                      borderRadius: '4px',
                      transition: 'width 0.1s ease'
                    }} />
                  </div>
                </div>
              </>
            )}
          </div>
        )}
        
        {/* Status indicator */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 20px',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '20px',
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: getStatusColor(),
            animation: connectionStatus === 'connected' ? 'pulse 2s infinite' : 'none'
          }} />
          <span style={{ fontSize: '14px' }}>{getStatusText()}</span>
        </div>
        
        {/* Audio level indicator */}
        {(isRecording || isPlaying) && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 20px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '20px',
            backdropFilter: 'blur(10px)'
          }}>
            <span style={{ fontSize: '14px' }}>Audio Level:</span>
            <div style={{
              width: '100px',
              height: '6px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '3px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${audioLevel * 100}%`,
                height: '100%',
                backgroundColor: '#6366f1',
                borderRadius: '3px',
                transition: 'width 0.1s ease'
              }} />
            </div>
            <span style={{ fontSize: '12px', opacity: 0.7 }}>
              {Math.round(audioLevel * 100)}%
            </span>
          </div>
        )}
      </div>
      
      {/* Instructions */}
      <div style={{
        marginTop: '40px',
        padding: '20px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '15px',
        maxWidth: '500px',
        textAlign: 'center'
      }}>
        <h3 style={{ marginBottom: '15px', fontSize: '1.2rem' }}>How it works:</h3>
        <ul style={{ 
          textAlign: 'left', 
          lineHeight: '1.6',
          opacity: 0.8,
          listStyle: 'none',
          padding: 0
        }}>
          <li>🎤 Use microphone for real-time voice detection</li>
          <li>📁 Upload MP3/audio files for music visualization</li>
          <li>🎨 Choose from 3 animation styles: Organic, Modern, or Geometric</li>
          <li>🔊 All animations respond to audio intensity in real-time</li>
          <li>✨ Dynamic gradients, smooth curves, and particle effects</li>
          <li>⏯️ Control playback with play/pause and seek functionality</li>
        </ul>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default VoiceChatDemo;