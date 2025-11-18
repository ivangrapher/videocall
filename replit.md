# Video Call Application

## Overview
A simple WebRTC-based video calling application built with Node.js, Express, and Socket.IO. This project enables real-time peer-to-peer video and audio communication through room-based calling.

## Recent Changes
- **November 17, 2025**: Initial project setup
  - Created complete video calling application from scratch
  - Configured Node.js server with Express and Socket.IO
  - Implemented WebRTC peer-to-peer connection handling
  - Set up responsive frontend with video/audio controls
  - Configured for Replit deployment on port 5000

## Project Architecture

### Backend (server.js)
- **Express Server**: Serves static files and handles HTTP requests
- **Socket.IO**: Manages real-time WebSocket connections for signaling
- **Room System**: Allows users to join specific rooms by ID
- **WebRTC Signaling**: Handles offer/answer exchange and ICE candidates

### Frontend (public/)
- **index.html**: Main application interface
- **app.js**: WebRTC client logic and Socket.IO event handling
- **style.css**: Responsive design with gradient background

### Key Features
1. Room-based video calling
2. Real-time video and audio streaming
3. Toggle controls for video/audio
4. End call functionality
5. Responsive design for mobile and desktop

## Technology Stack
- **Runtime**: Node.js 20
- **Backend Framework**: Express.js
- **Real-time Communication**: Socket.IO
- **WebRTC**: Native browser API
- **STUN Server**: Google's public STUN server

## Configuration
- **Port**: 5000 (frontend)
- **Host**: 0.0.0.0 (required for Replit)
- **Deployment**: Autoscale (stateless web application)

## How It Works
1. User enters a room ID and clicks "Join Room"
2. Browser requests camera/microphone permissions
3. User's video stream is captured and displayed locally
4. Socket.IO connects to the server and joins the specified room
5. When another user joins the same room:
   - WebRTC peer connection is established
   - Offer/answer negotiation occurs via Socket.IO
   - ICE candidates are exchanged
   - Direct peer-to-peer video/audio stream is established

## User Preferences
None specified yet.

## Dependencies
- express: ^4.18.2
- socket.io: ^4.6.1

## Notes
- The GitHub repository (tarabukinivan/videocall) was empty, so this application was created from scratch
- WebRTC requires HTTPS in production for camera/microphone access (Replit deployments handle this automatically)
- The application uses Google's public STUN server for NAT traversal
