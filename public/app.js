const socket = io();

let localStream;
let remoteStream;
let peerConnection;
let roomId;
let iceCandidateBuffer = [];

const configuration = {
    iceServers: [
        {
            urls: 'stun:stun.l.google.com:19302'
        }
    ]
};

const localVideo = document.getElementById('local-video');
const remoteVideo = document.getElementById('remote-video');
const roomInput = document.getElementById('room-id');
const joinBtn = document.getElementById('join-btn');
const toggleVideoBtn = document.getElementById('toggle-video');
const toggleAudioBtn = document.getElementById('toggle-audio');
const endCallBtn = document.getElementById('end-call');

joinBtn.addEventListener('click', joinRoom);
toggleVideoBtn.addEventListener('click', toggleVideo);
toggleAudioBtn.addEventListener('click', toggleAudio);
endCallBtn.addEventListener('click', endCall);

async function joinRoom() {
    roomId = roomInput.value.trim();
    if (!roomId) {
        alert('Please enter a room ID');
        return;
    }

    try {
        localStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });

        localVideo.srcObject = localStream;
        joinBtn.disabled = true;
        roomInput.disabled = true;
        toggleVideoBtn.classList.add('active');
        toggleAudioBtn.classList.add('active');

        socket.emit('join-room', roomId);
    } catch (error) {
        console.error('Error accessing media devices:', error);
        alert('Could not access camera/microphone. Please check permissions.');
    }
}

socket.on('user-connected', async (userId) => {
    console.log('User connected:', userId);
    await createPeerConnection();
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    socket.emit('offer', { offer, roomId });
});

socket.on('offer', async (data) => {
    console.log('Received offer');
    await createPeerConnection();
    await peerConnection.setRemoteDescription(new RTCSessionDescription(data.offer));
    await processBufferedIceCandidates();
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    socket.emit('answer', { answer, roomId });
});

socket.on('answer', async (data) => {
    console.log('Received answer');
    await peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
    await processBufferedIceCandidates();
});

socket.on('ice-candidate', async (data) => {
    console.log('Received ICE candidate');
    
    if (!peerConnection || !peerConnection.remoteDescription) {
        console.log('Buffering ICE candidate until peer connection is ready');
        iceCandidateBuffer.push(data.candidate);
        return;
    }
    
    try {
        await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
    } catch (error) {
        console.error('Error adding ICE candidate:', error);
    }
});

async function createPeerConnection() {
    peerConnection = new RTCPeerConnection(configuration);

    remoteStream = new MediaStream();
    remoteVideo.srcObject = remoteStream;

    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });

    peerConnection.ontrack = (event) => {
        event.streams[0].getTracks().forEach(track => {
            remoteStream.addTrack(track);
        });
    };

    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            socket.emit('ice-candidate', { candidate: event.candidate, roomId });
        }
    };

    peerConnection.onconnectionstatechange = () => {
        console.log('Connection state:', peerConnection.connectionState);
    };
}

async function processBufferedIceCandidates() {
    if (iceCandidateBuffer.length > 0 && peerConnection && peerConnection.remoteDescription) {
        console.log(`Processing ${iceCandidateBuffer.length} buffered ICE candidates`);
        for (const candidate of iceCandidateBuffer) {
            try {
                await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (error) {
                console.error('Error adding buffered ICE candidate:', error);
            }
        }
        iceCandidateBuffer = [];
    }
}

function toggleVideo() {
    if (!localStream) return;
    
    const videoTrack = localStream.getVideoTracks()[0];
    videoTrack.enabled = !videoTrack.enabled;
    toggleVideoBtn.classList.toggle('active');
}

function toggleAudio() {
    if (!localStream) return;
    
    const audioTrack = localStream.getAudioTracks()[0];
    audioTrack.enabled = !audioTrack.enabled;
    toggleAudioBtn.classList.toggle('active');
}

function endCall() {
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
    }
    
    if (peerConnection) {
        peerConnection.close();
    }
    
    localVideo.srcObject = null;
    remoteVideo.srcObject = null;
    
    joinBtn.disabled = false;
    roomInput.disabled = false;
    roomInput.value = '';
    
    toggleVideoBtn.classList.remove('active');
    toggleAudioBtn.classList.remove('active');
    
    location.reload();
}
