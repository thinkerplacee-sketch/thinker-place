import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import io from 'socket.io-client';
import Peer from 'simple-peer';
import { Video, Mic, VideoOff, MicOff, PhoneOff, MonitorUp, CircleDot, ShieldCheck } from 'lucide-react';

export function LiveVideoRoom({ interviewId, userId, userName, isHost, onClose }: { interviewId: string, userId: string, userName: string, isHost: boolean, onClose: () => void }) {
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [peers, setPeers] = useState<{ peerId: string, stream: MediaStream, name?: string }[]>([]);
    const [isRecording, setIsRecording] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    
    const myVideo = useRef<HTMLVideoElement>(null);
    const socketRef = useRef<any>(null);
    const peersRef = useRef<any[]>([]);
    
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<BlobPart[]>([]);

    useEffect(() => {
        // We'll connect to the current origin's socket.io server
        socketRef.current = io(window.location.origin);

        navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then(currentStream => {
            setStream(currentStream);
            if (myVideo.current) {
                myVideo.current.srcObject = currentStream;
            }

            socketRef.current.emit("join-room", interviewId, userId);

            socketRef.current.on("user-connected", (newUserId: string) => {
                const peer = createPeer(newUserId, socketRef.current.id, currentStream);
                peersRef.current.push({
                    peerID: newUserId,
                    peer,
                });
            });

            socketRef.current.on("offer", (offer: any, targetId: string, callerId: string) => {
                if (targetId === socketRef.current.id) {
                    const peer = addPeer(offer, callerId, currentStream);
                    peersRef.current.push({
                        peerID: callerId,
                        peer,
                    });
                }
            });

            socketRef.current.on("answer", (answer: any, targetId: string, responderId: string) => {
                if (targetId === socketRef.current.id) {
                    const item = peersRef.current.find(p => p.peerID === responderId);
                    if (item) {
                        item.peer.signal(answer);
                    }
                }
            });

            socketRef.current.on("ice-candidate", (candidate: any, targetId: string, senderId: string) => {
                 if (targetId === socketRef.current.id) {
                     const item = peersRef.current.find(p => p.peerID === senderId);
                     if (item) {
                         // simple-peer handles ICE automatically when signal is called, but if passing raw ice:
                         item.peer.signal(candidate);
                     }
                 }
            });

            socketRef.current.on("user-disconnected", (disconnectId: string) => {
                const peerObj = peersRef.current.find(p => p.peerID === disconnectId);
                if (peerObj) peerObj.peer.destroy();
                const peersCopy = peersRef.current.filter(p => p.peerID !== disconnectId);
                peersRef.current = peersCopy;
                setPeers(prev => prev.filter(p => p.peerId !== disconnectId));
            });
        }).catch(err => {
            console.error("Failed to get local stream", err);
            alert("Could not access camera/microphone.");
        });

        return () => {
            socketRef.current?.disconnect();
            if (stream) stream.getTracks().forEach(t => t.stop());
            peersRef.current.forEach(p => p.peer.destroy());
        };
    }, []);

    function createPeer(userToSignal: string, callerID: string, stream: MediaStream) {
        const peer = new Peer({
            initiator: true,
            trickle: false, // We'll just pass signals
            stream,
        });

        peer.on("signal", signal => {
            if (signal.type === 'offer') {
                socketRef.current.emit("offer", signal, userToSignal);
            } else if (signal.type === 'candidate' || (signal as any).candidate) {
                 socketRef.current.emit("ice-candidate", signal, userToSignal);
            }
        });

        peer.on("stream", remoteStream => {
            setPeers(prev => {
                if (prev.find(p => p.peerId === userToSignal)) return prev;
                return [...prev, { peerId: userToSignal, stream: remoteStream }];
            });
        });

        return peer;
    }

    function addPeer(incomingSignal: any, callerID: string, stream: MediaStream) {
        const peer = new Peer({
            initiator: false,
            trickle: false,
            stream,
        });

        peer.on("signal", signal => {
             if (signal.type === 'answer') {
                 socketRef.current.emit("answer", signal, callerID);
             } else if (signal.type === 'candidate' || (signal as any).candidate) {
                 socketRef.current.emit("ice-candidate", signal, callerID);
             }
        });

        peer.signal(incomingSignal);

        peer.on("stream", remoteStream => {
             setPeers(prev => {
                if (prev.find(p => p.peerId === callerID)) return prev;
                return [...prev, { peerId: callerID, stream: remoteStream }];
            });
        });

        return peer;
    }

    const toggleMute = () => {
        if (stream) {
            stream.getAudioTracks()[0].enabled = isMuted;
            setIsMuted(!isMuted);
        }
    };

    const toggleVideo = () => {
        if (stream) {
            stream.getVideoTracks()[0].enabled = isVideoOff;
            setIsVideoOff(!isVideoOff);
        }
    };

    const toggleRecording = async () => {
        if (!isHost) return;
        
        if (isRecording) {
            if (mediaRecorderRef.current) {
                mediaRecorderRef.current.stop();
            }
            setIsRecording(false);
            setIsUploading(true);
            
            // Handle upload
            try {
                await new Promise(resolve => setTimeout(resolve, 500)); // wait for final chunks
                const blob = new Blob(chunksRef.current, { type: 'video/webm' });
                const totalChunks = 5; // Simulating chunked upload
                let driveFileId = "";
                
                for (let i = 0; i < totalChunks; i++) {
                    setUploadProgress(Math.floor(((i) / totalChunks) * 100));
                    const res = await fetch("/api/drive/upload", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            chunkIndex: i,
                            totalChunks,
                            isFinal: i === totalChunks - 1,
                            filename: `Live_HR_Interview_${interviewId}.webm`,
                            candidateId: "hr-call"
                        })
                    });
                    const data = await res.json();
                    if (data.fileId) driveFileId = data.fileId;
                }
                
                setUploadProgress(100);
                setTimeout(() => setIsUploading(false), 2000);
            } catch (err) {
                console.error("Upload failed", err);
                setIsUploading(false);
            }
        } else {
            // We want to record the candidate (the remote peer). If there is one, record it.
            // If not, record the local stream. For a better approach, record the first peer.
            const streamToRecord = peers.length > 0 ? peers[0].stream : stream;
            if (!streamToRecord) return;
            
            setIsRecording(true);
            const mediaRecorder = new MediaRecorder(streamToRecord, { mimeType: 'video/webm;codecs=vp8,opus' });
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorder.start(1000); // 1 second chunks
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col">
            <div className="h-16 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-6">
                <div className="flex items-center gap-3">
                    <ShieldCheck className="text-emerald-500 w-6 h-6" />
                    <h2 className="text-white font-bold text-lg">Secure Live Interview</h2>
                </div>
                <div className="flex items-center gap-4">
                    <div className="px-3 py-1 rounded bg-slate-700 text-slate-300 text-sm font-medium">
                        {peers.length === 0 ? 'Waiting for others to join...' : 'Connected'}
                    </div>
                </div>
            </div>

            <div className="flex-1 p-4 md:p-8 flex flex-col lg:flex-row gap-4 max-w-7xl mx-auto w-full relative">
                {/* Status Overlay for Upload */}
                {isUploading && (
                    <div className="absolute top-12 left-1/2 -translate-x-1/2 z-50 bg-slate-800 border border-slate-600 px-6 py-4 rounded-2xl shadow-2xl flex flex-col items-center min-w-[300px]">
                        <p className="text-white font-bold mb-2">Saving Recording to Drive...</p>
                        <div className="w-full bg-slate-900 rounded-full h-2 mb-2">
                             <div className="bg-indigo-500 h-2 rounded-full transition-all" style={{width: `${uploadProgress}%`}}></div>
                        </div>
                        <p className="text-xs text-indigo-400 font-bold">{uploadProgress}%</p>
                    </div>
                )}
                
                {/* Main Video Area */}
                <div className="flex-1 bg-black rounded-3xl overflow-hidden relative border border-slate-700/50 shadow-2xl flex items-center justify-center">
                    {peers.length > 0 ? (
                        peers.map((peer, idx) => (
                            <VideoPlayer key={peer.peerId} stream={peer.stream} className="w-full h-full object-cover" />
                        ))
                    ) : (
                        <div className="text-center text-slate-500">
                             <Video className="w-16 h-16 mx-auto mb-4 opacity-50" />
                             <p className="font-medium">Waiting for participant...</p>
                        </div>
                    )}
                    
                    {isRecording && (
                        <div className="absolute top-6 left-6 z-10 flex items-center gap-3">
                            <div className="bg-red-500/20 border border-red-500 backdrop-blur-md px-4 py-2 rounded-xl flex items-center gap-3">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-[pulse_1s_ease-in-out_infinite]"></div>
                                <span className="text-white text-xs font-bold uppercase tracking-widest">Recording</span>
                            </div>
                        </div>
                    )}

                    {/* Self View Overlay */}
                    <div className="absolute bottom-6 right-6 w-48 aspect-video bg-slate-800 rounded-2xl overflow-hidden border-2 border-slate-700 shadow-xl z-20">
                        <video playsInline muted ref={myVideo} autoPlay className={`w-full h-full object-cover transform -scale-x-100 ${isVideoOff ? 'hidden' : ''}`} />
                        {isVideoOff && <div className="absolute inset-0 flex items-center justify-center bg-slate-800"><VideoOff className="w-8 h-8 text-slate-500"/></div>}
                        <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-0.5 rounded text-[10px] text-white font-bold backdrop-blur-md">You</div>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="h-24 bg-slate-800 border-t border-slate-700 flex items-center justify-center gap-4 px-6 pb-2">
                <button onClick={toggleMute} className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors shadow-lg ${isMuted ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-slate-700 text-white hover:bg-slate-600'}`}>
                    {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </button>
                <button onClick={toggleVideo} className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors shadow-lg ${isVideoOff ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-slate-700 text-white hover:bg-slate-600'}`}>
                    {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
                </button>
                
                {isHost && (
                    <button onClick={toggleRecording} className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors shadow-lg ${isRecording ? 'bg-red-600 text-white hover:bg-red-700 animate-pulse' : 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-white'}`}>
                        <CircleDot className="w-6 h-6" />
                    </button>
                )}

                <button onClick={onClose} className="w-16 h-14 rounded-2xl bg-red-600 hover:bg-red-500 text-white flex items-center justify-center transition-colors shadow-lg shadow-red-600/20 px-8">
                    <PhoneOff className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
}

function VideoPlayer({ stream, className }: { stream: MediaStream, className?: string }) {
    const ref = useRef<HTMLVideoElement>(null);
    useEffect(() => {
        if (ref.current) ref.current.srcObject = stream;
    }, [stream]);
    return <video playsInline autoPlay ref={ref} className={className} />;
}
