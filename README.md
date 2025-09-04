# Voice Chat Blob Animation

A React prototype featuring smooth animated blobs that respond to voice input, perfect for voice chat applications.

## Features

- **Real-time Audio Response**: Blob animation intensity changes based on microphone input
- **Smooth Organic Animation**: Uses noise-based algorithms for natural blob movement
- **Voice Chat Integration**: Built-in microphone access and audio level detection
- **Responsive Design**: Scalable SVG animations with customizable colors and sizes
- **Modern React**: Hooks-based architecture with clean component design

## Components

### `VoiceBlobAnimation`
Core blob animation component with voice responsiveness.

**Props:**
- `isActive` (boolean): Whether voice chat is active
- `audioLevel` (number): 0-1 audio intensity level
- `size` (number): Blob container size in pixels
- `color` (string): Primary blob color

### `VoiceChatDemo`
Complete demo application with microphone integration.

## Quick Start

```bash
npm install
npm run dev
```

## Usage

```jsx
import VoiceBlobAnimation from './VoiceBlobAnimation';

function App() {
  return (
    <VoiceBlobAnimation
      isActive={true}
      audioLevel={0.7}
      size={200}
      color="#6366f1"
    />
  );
}
```

## Technical Implementation

- **Noise Generation**: Simple trigonometric noise function for smooth randomness
- **Spline Curves**: Catmull-Rom splines for organic blob shapes
- **Audio Analysis**: Web Audio API for real-time microphone level detection
- **SVG Animation**: RequestAnimationFrame for smooth 60fps rendering

## Browser Support

Requires modern browsers with:
- Web Audio API support
- SVG animations
- ES6+ JavaScript features
- MediaDevices API for microphone access

## Customization

The blob animation can be easily customized:
- Adjust `numPoints` for blob complexity
- Modify `speed` for animation pace
- Change `minRadius`/`maxRadius` for size variation
- Update gradient colors for different themes