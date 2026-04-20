import React, { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import Peer from "simple-peer";
import styles from "../styles/videoComponent.module.css";
import server from "../environment";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { IconButton, Button, Badge } from "@mui/material";
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import CallEndIcon from '@mui/icons-material/CallEnd';
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare';
import ChatIcon from '@mui/icons-material/Chat';
import GroupIcon from '@mui/icons-material/Group';
import ClosedCaptionIcon from '@mui/icons-material/ClosedCaption';
import ClosedCaptionOffIcon from '@mui/icons-material/ClosedCaptionOff';

export default function VideoMeet() {
  const { meetingCode } = useParams();
  const navigate = useNavigate();

  const getFormattedName = (rawName) => {
    if (!rawName) return "Guest";
    if (rawName === "Guest" || rawName === "User") return rawName;
    if (rawName.includes("@")) return rawName.split("@")[0];
    return rawName.split(" ")[0];
  };

  const getLocalParticipantName = () => {
    if (!localStorage.getItem("token")) {
      return sessionStorage.getItem("guestName") || "Guest";
    }
    const rawName = localStorage.getItem("username") || localStorage.getItem("name") || "User";
    return getFormattedName(rawName);
  };

  const [isValidating, setIsValidating] = useState(true);
  const socketRef = useRef(null);
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const peersRef = useRef({});
  const screenStreamRef = useRef(null);

  const [remoteStreams, setRemoteStreams] = useState([]);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const audioEnabledRef = useRef(audioEnabled);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [activeScreenSharer, setActiveScreenSharer] = useState(null);
  const [maximizedUser, setMaximizedUser] = useState(null);
  
  const [peerStatuses, setPeerStatuses] = useState({});

  const [chatVisible, setChatVisible] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const chatVisibleRef = useRef(chatVisible);

  useEffect(() => {
    chatVisibleRef.current = chatVisible;
    if (chatVisible) {
      setUnreadChatCount(0);
    }
  }, [chatVisible]);

  const [participantsVisible, setParticipantsVisible] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef(null);

  const [spokenTranscripts, setSpokenTranscripts] = useState([]);
  const [interimTranscript, setInterimTranscript] = useState("");
  const recognitionRef = useRef(null);
  const [isTranscriptActive, setIsTranscriptActive] = useState(false);
  const isTranscriptActiveRef = useRef(false);

  useEffect(() => {
    audioEnabledRef.current = audioEnabled;
  }, [audioEnabled]);

  const spokenTranscriptsRef = useRef(spokenTranscripts);
  useEffect(() => {
    spokenTranscriptsRef.current = spokenTranscripts;
  }, [spokenTranscripts]);

  const interimTranscriptRef = useRef(interimTranscript);
  useEffect(() => {
    interimTranscriptRef.current = interimTranscript;
  }, [interimTranscript]);

  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    isTranscriptActiveRef.current = isTranscriptActive;
  }, [isTranscriptActive]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let currentInterim = "";
        let finalTranscriptsArr = [];
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptText = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
             if (transcriptText.trim()) {
                 finalTranscriptsArr.push(transcriptText.trim());
             }
          } else {
             currentInterim += transcriptText + " ";
          }
        }
        
        console.log("[Transcript DEBUG] onresult fired. Interim:", currentInterim, "Final array:", finalTranscriptsArr);
        
        setInterimTranscript(currentInterim.trim());
        
        if (finalTranscriptsArr.length > 0) {
           setSpokenTranscripts(prev => {
               const newArr = [...prev, ...finalTranscriptsArr];
               console.log("[Transcript DEBUG] Updated spokenTranscripts state:", newArr);
               return newArr;
           });
        }
      };

      recognition.onerror = (event) => {
        console.error("[Transcript ERROR] Error encountered:", event.error);
        if (event.error === 'not-allowed') {
            setIsTranscriptActive(false);
            isTranscriptActiveRef.current = false;
        }
      };

      recognition.onend = () => {
         console.log("[Transcript DEBUG] onend triggered. Active:", isTranscriptActiveRef.current);
         // Flush interim transcripts that were dropped by the browser before it could mark them as final
         if (interimTranscriptRef.current && interimTranscriptRef.current.trim()) {
             const flushedText = interimTranscriptRef.current.trim();
             console.log("[Transcript DEBUG] Flushing dropped interim transcript:", flushedText);
             setSpokenTranscripts(prev => {
                 const newArr = [...prev, flushedText];
                 console.log("[Transcript DEBUG] Post-flush state:", newArr);
                 return newArr;
             });
             setInterimTranscript("");
         }

         // Auto-restart if it was enabled and audio is still on
         if (isTranscriptActiveRef.current && audioEnabledRef.current && recognitionRef.current) {
             setTimeout(() => {
                 try {
                     console.log("[Transcript DEBUG] Auto-restarting recognition...");
                     recognitionRef.current.start();
                 } catch(e) {
                     console.error("[Transcript ERROR] Auto-restart failed:", e);
                 }
             }, 300);
         }
      };

      recognitionRef.current = recognition;
    }

    return () => {
       if (recognitionRef.current) {
           recognitionRef.current.stop();
       }
    };
  }, []);

  const toggleTranscript = () => {
      const isGuest = !localStorage.getItem("token");
      if (isGuest) {
          alert("Login to enable transcription and AI summary");
          return;
      }

      if (!recognitionRef.current) {
          alert("Speech recognition is not supported in this browser. Please try Chrome or Edge.");
          return;
      }
      
      if (!isTranscriptActive) {
          if (!audioEnabled) {
              alert("Please enable microphone first to start transcript.");
              return;
          }
          setIsTranscriptActive(true);
          isTranscriptActiveRef.current = true;
          try {
              console.log("[Transcript] CC button clicked. Starting recognition...");
              recognitionRef.current.start();
          } catch(e) {
              console.error("[Transcript] Failed to manually start recognition:", e);
          }
      } else {
          setIsTranscriptActive(false);
          isTranscriptActiveRef.current = false;
          try {
              console.log("[Transcript] CC button clicked. Stopping recognition...");
              recognitionRef.current.stop();
          } catch(e) {
              console.error("[Transcript] Failed to manually stop recognition:", e);
          }
      }
  };

  useEffect(() => {
      if (!audioEnabled && isTranscriptActiveRef.current && recognitionRef.current) {
          // If audio disabled, temporary stop transcript, but don't toggle off `isTranscriptActive` state
          // Alternatively, just let it fail. For stability, let's explicitly stop.
          recognitionRef.current.stop();
      } else if (audioEnabled && isTranscriptActiveRef.current && recognitionRef.current) {
          try {
             recognitionRef.current.start();
          } catch(e) {}
      }
  }, [audioEnabled]);

  useEffect(() => {
    start();
    
    const handleBeforeUnload = () => {
        if (recognitionRef.current && isTranscriptActiveRef.current) {
            try { recognitionRef.current.stop(); } catch(e) {}
        }
        sendTranscriptData();
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
        cleanup();
    };
  }, []);

  useEffect(() => {
    if (chatVisible && messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, chatVisible]);

  const start = async () => {
    try {
      const inputCode = meetingCode.trim().toUpperCase();
      const token = localStorage.getItem("token") || "";
      const res = await axios.post(`${server}/api/v1/meetings/validate`, { code: inputCode, token });
      if (res.data && res.data.valid) {
        setIsValidating(false);
      } else {
        throw new Error("Invalid meeting code");
      }
    } catch (e) {
      alert("Invalid meeting code. Please check and try again.");
      if (localStorage.getItem("token")) {
          navigate("/home", {replace: true});
      } else {
          navigate("/", {replace: true});
      }
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      localStreamRef.current = stream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      socketRef.current = io(server, {
        transports: ["websocket"],
      });

      socketRef.current.on("connect", () => {
        socketRef.current.emit("join-call", meetingCode, getLocalParticipantName());
      });

      socketRef.current.on("users-in-room", (users) => {
        users.forEach((userObj) => {
          const userId = userObj.id || userObj;
          const userName = userObj.name || "Guest";
          if (userId === socketRef.current.id) return;
          createPeer(userId, true, userName);
        });
      });

      socketRef.current.on("user-joined", (newUserId, newUserName) => {
        if (newUserId === socketRef.current.id) return;
        createPeer(newUserId, false, newUserName || "Guest");
        const videoTrack = localStreamRef.current?.getVideoTracks()[0];
        const audioTrack = localStreamRef.current?.getAudioTracks()[0];
        if (videoTrack) socketRef.current.emit("peer-status", { type: "video", enabled: videoTrack.enabled });
        if (audioTrack) socketRef.current.emit("peer-status", { type: "audio", enabled: audioTrack.enabled });
        if (screenStreamRef.current) socketRef.current.emit("screen-share", true);
      });

      socketRef.current.on("signal", (fromId, message) => {
        if (!peersRef.current[fromId]) {
          createPeer(fromId, false);
        }
        const payload = JSON.parse(message);
        peersRef.current[fromId]?.peer?.signal(payload);
      });

      socketRef.current.on("peer-status", (fromId, status) => {
        setPeerStatuses(prev => ({
          ...prev,
          [fromId]: { ...(prev[fromId] || { video: true, audio: true }), [status.type]: status.enabled }
        }));
      });

      socketRef.current.on("screen-share", (fromId, isSharing) => {
        if (isSharing) {
          setActiveScreenSharer(fromId);
        } else {
          setActiveScreenSharer((prev) => (prev === fromId ? null : prev));
          setMaximizedUser((prev) => (prev === fromId ? null : prev));
        }
      });

      socketRef.current.on("user-left", (id) => {
        if (peersRef.current[id]) {
          peersRef.current[id].peer.destroy();
          delete peersRef.current[id];
        }
        setRemoteStreams((prev) => prev.filter((p) => p.id !== id));
        setPeerStatuses((prev) => {
          const newStatuses = { ...prev };
          delete newStatuses[id];
          return newStatuses;
        });
        setActiveScreenSharer((prev) => (prev === id ? null : prev));
        setMaximizedUser((prev) => (prev === id ? null : prev));
      });

      socketRef.current.on("chat-message", (data, sender, socketId, timestamp) => {
        setMessages((prev) => [...prev, { data, sender, socketId, timestamp }]);
        if (!chatVisibleRef.current && socketId !== socketRef.current.id) {
            setUnreadChatCount((prev) => prev + 1);
        }
      });

    } catch (err) {
      console.error("Media access denied:", err);
      alert("Please allow camera and microphone access.");
    }
  };

  const createPeer = (peerId, initiator, peerName) => {
    if (peersRef.current[peerId]) return;

    setPeerStatuses(prev => ({
        ...prev,
        [peerId]: { ...(prev[peerId] || { video: true, audio: true }), name: peerName || "Guest" }
    }));

    let streamToUse = localStreamRef.current;
    if (screenStreamRef.current) {
      const screenVid = screenStreamRef.current.getVideoTracks()[0];
      const audio = localStreamRef.current?.getAudioTracks()[0];
      streamToUse = new MediaStream([screenVid, audio].filter(Boolean));
    }

    const peer = new Peer({
      initiator,
      trickle: false,
      stream: streamToUse,
      config: {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
        ],
      },
    });

    peer.on("signal", (data) => {
      socketRef.current.emit("signal", peerId, JSON.stringify(data));
    });

    peer.on("stream", (remoteStream) => {
      setRemoteStreams((prev) => {
        const existingIndex = prev.findIndex((p) => p.id === peerId);
        if (existingIndex !== -1) {
          const updated = [...prev];
          updated[existingIndex] = { id: peerId, stream: remoteStream };
          return updated;
        }
        return [...prev, { id: peerId, stream: remoteStream }];
      });
      
      setPeerStatuses(prev => {
        if (prev[peerId]) return prev;
        return { ...prev, [peerId]: { video: true, audio: true } };
      });
    });

    peersRef.current[peerId] = { peer };
  };

  const toggleVideo = () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setVideoEnabled(track.enabled);
    socketRef.current?.emit("peer-status", { type: "video", enabled: track.enabled });
  };

  const toggleAudio = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setAudioEnabled(track.enabled);
    audioEnabledRef.current = track.enabled;
    socketRef.current?.emit("peer-status", { type: "audio", enabled: track.enabled });
  };

  const stopScreenShare = () => {
    if (!screenStreamRef.current) return;
    
    const screenTrack = screenStreamRef.current.getVideoTracks()[0];
    const cameraTrack = localStreamRef.current?.getVideoTracks()[0];

    screenStreamRef.current.getTracks().forEach((track) => track.stop());
    screenStreamRef.current = null;

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }

    Object.values(peersRef.current).forEach((p) => {
      if (p.peer && !p.peer.destroyed && cameraTrack) {
        const senders = p.peer._pc?.getSenders() || [];
        const sender = senders.find(s => s.track && s.track.kind === "video");
        if (sender && sender.track) {
          p.peer.replaceTrack(sender.track, cameraTrack, localStreamRef.current);
        }
      }
    });

    setIsScreenSharing(false);
    setActiveScreenSharer(null);
    setMaximizedUser((prev) => (prev === socketRef.current?.id ? null : prev));
    socketRef.current?.emit("screen-share", false);
    socketRef.current?.emit("peer-status", { type: "video", enabled: cameraTrack ? cameraTrack.enabled : true });
  };

  const toggleScreenShare = async () => {
    if (activeScreenSharer && activeScreenSharer !== socketRef.current?.id) {
      alert("Screen sharing is already active.");
      return;
    }

    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        screenStreamRef.current = screenStream;
        const screenTrack = screenStream.getVideoTracks()[0];
        const cameraTrack = localStreamRef.current?.getVideoTracks()[0];

        screenTrack.onended = () => {
          stopScreenShare();
        };

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }

        Object.values(peersRef.current).forEach((p) => {
          if (p.peer && !p.peer.destroyed && screenTrack) {
            const senders = p.peer._pc?.getSenders() || [];
            const sender = senders.find(s => s.track && s.track.kind === "video");
            if (sender && sender.track) {
              p.peer.replaceTrack(sender.track, screenTrack, localStreamRef.current);
            }
          }
        });

        setIsScreenSharing(true);
        setActiveScreenSharer(socketRef.current?.id);
        socketRef.current?.emit("screen-share", true);
        socketRef.current?.emit("peer-status", { type: "video", enabled: true });
      } catch (err) {
        console.error("Screen sharing failed:", err);
      }
    } else {
      stopScreenShare();
    }
  };

  const sendMessage = (e) => {
      e.preventDefault();
      if (!messageInput.trim()) return;
      socketRef.current.emit("chat-message", messageInput, getLocalParticipantName());
      setMessageInput("");
  };

  const sendTranscriptData = async () => {
      const finalInterim = interimTranscriptRef.current || "";
      const finalSpoken = [...(spokenTranscriptsRef.current || [])];
      if (finalInterim.trim()) {
          finalSpoken.push(finalInterim.trim());
      }

      const finalMessages = messagesRef.current || [];
      
      console.log("[Transcript DEBUG] Attempting to send data. Final spoken array:", finalSpoken, "Messages:", finalMessages);

      if (finalMessages.length > 0 || finalSpoken.length > 0) {
        console.log("[Transcript DEBUG] Sending summary/generate POST to backend...");
        try {
            await axios.post(`${server}/api/v1/summary/generate`, {
                meetingCode: meetingCode,
                chatMessages: finalMessages,
                spokenTranscripts: finalSpoken
            });
            console.log("[Transcript DEBUG] Summary/generate POST successful.");
            
            
            spokenTranscriptsRef.current = [];
            interimTranscriptRef.current = "";
            messagesRef.current = [];
            
        } catch (e) {
            console.error("[Transcript ERROR] Failed to save transcript and summary", e);
            
            const payload = JSON.stringify({
                meetingCode: meetingCode,
                chatMessages: finalMessages,
                spokenTranscripts: finalSpoken
            });
            navigator.sendBeacon(`${server}/api/v1/summary/generate`, new Blob([payload], { type: 'application/json' }));
        }
      } else {
        console.log("[Transcript DEBUG] Nothing to send. Messages and finalSpoken are empty.");
      }
  };

  const leaveCall = async () => {
    
    if (recognitionRef.current && isTranscriptActiveRef.current) {
        try { recognitionRef.current.stop(); } catch(e) {}
    }
    
    
    await new Promise(resolve => setTimeout(resolve, 50)); 
    
    await sendTranscriptData();
    cleanup();
    if (localStorage.getItem("token")) {
        navigate("/home", {replace: true});
    } else {
        navigate("/", {replace: true});
    }
  };

  const cleanup = () => {
    Object.values(peersRef.current).forEach((p) => {
      if(p && p.peer) p.peer.destroy();
    });
    peersRef.current = {};
    if (socketRef.current) {
        socketRef.current.disconnect();
    }
    if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
    }
    if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
    }
  };

  if (isValidating) {
    return (
      <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', background: 'radial-gradient(circle at 50% 0%, #1e293b 0%, #0b1120 70%)', color: '#f8fafc' }}>
        <h2 style={{ fontWeight: 600, letterSpacing: '0.5px' }}>Verifying Secure Connection...</h2>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.logo}>SmartMeet</div>
        <div className={styles.meetingInfo} style={{ position: 'relative' }}>
          <div className={styles.roomBadge}>Room: <span>{meetingCode.toUpperCase()}</span></div>
          <div className={styles.participantBadge} onClick={() => setParticipantsVisible(!participantsVisible)} style={{ cursor: 'pointer' }}>
            <GroupIcon sx={{ fontSize: 16 }} /> {remoteStreams.length + 1}
          </div>
          {participantsVisible && (
              <div style={{
                  position: 'absolute', top: '100%', right: 0, marginTop: '12px',
                  background: 'var(--layer-bg)', backdropFilter: 'blur(12px)',
                  border: '1px solid var(--border-color)', borderRadius: '12px',
                  padding: '16px', minWidth: '220px', zIndex: 100,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                  display: 'flex', flexDirection: 'column', gap: '8px',
                  textAlign: 'left'
              }}>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--dusty-mauve)', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Participants</span>
                      <span style={{ background: 'var(--soft-slate)', padding: '2px 8px', borderRadius: '12px', color: 'var(--warm-beige)', fontSize: '12px' }}>{remoteStreams.length + 1}</span>
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--warm-beige)', padding: '4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }}></div>
                      {getLocalParticipantName()} <span style={{ color: 'var(--muted-text)', fontSize: '13px' }}>(You)</span>
                  </div>
                  {remoteStreams.map(remote => {
                      const status = peerStatuses[remote.id] || {};
                      return (
                          <div key={remote.id} style={{ fontSize: '14px', color: 'var(--warm-beige)', padding: '4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--dusty-mauve)' }}></div>
                              {getFormattedName(status.name)}
                          </div>
                      );
                  })}
              </div>
          )}
        </div>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.videoGrid}>
          
          <div 
            className={styles.videoWrapper}
            onClick={() => {
              if (activeScreenSharer === socketRef.current?.id) {
                setMaximizedUser(prev => prev === socketRef.current?.id ? null : socketRef.current?.id);
              }
            }}
            style={maximizedUser === socketRef.current?.id ? {
              position: 'fixed', top: '72px', left: 0, right: 0, bottom: '100px', 
              maxWidth: 'none', height: 'calc(100vh - 172px)', zIndex: 50, 
              borderRadius: 0, backgroundColor: '#000', cursor: 'pointer'
            } : (activeScreenSharer === socketRef.current?.id ? { cursor: 'pointer', border: '2px solid #4f46e5' } : {})}
          >
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className={`${styles.video} ${!videoEnabled ? styles.hiddenVideo : ""}`}
              style={maximizedUser === socketRef.current?.id ? { objectFit: 'contain' } : {}}
            />
            {!videoEnabled && (
              <div className={styles.avatarOverlay}>
                <div className={styles.avatarCircle}>{getLocalParticipantName().substring(0,3)}</div>
              </div>
            )}
            <div className={styles.nameTag}>
              {getLocalParticipantName()} {isScreenSharing ? "(Presenting)" : ""} {audioEnabled ? "" : <MicOffIcon sx={{ fontSize: 16, color: '#ef4444', ml: 0.5 }} />}
              {handRaised && <span style={{ marginLeft: '4px' }}>✋</span>}
            </div>
          </div>

          {remoteStreams.map((remote) => {
            const status = peerStatuses[remote.id] || { video: true, audio: true };
            return (
              <div 
                key={remote.id} 
                className={styles.videoWrapper}
                onClick={() => {
                  if (activeScreenSharer === remote.id) {
                    setMaximizedUser(prev => prev === remote.id ? null : remote.id);
                  }
                }}
                style={maximizedUser === remote.id ? {
                  position: 'fixed', top: '72px', left: 0, right: 0, bottom: '100px', 
                  maxWidth: 'none', height: 'calc(100vh - 172px)', zIndex: 50, 
                  borderRadius: 0, backgroundColor: '#000', cursor: 'pointer'
                } : (activeScreenSharer === remote.id ? { cursor: 'pointer', border: '2px solid #4f46e5' } : {})}
              >
                <video
                  autoPlay
                  playsInline
                  ref={(video) => { if (video) video.srcObject = remote.stream; }}
                  className={`${styles.video} ${!status.video ? styles.hiddenVideo : ""}`}
                  style={maximizedUser === remote.id ? { objectFit: 'contain' } : {}}
                />
                {!status.video && (
                  <div className={styles.avatarOverlay}>
                    <div className={styles.avatarCircle}>{getFormattedName(status.name).substring(0,3)}</div>
                  </div>
                )}
                <div className={styles.nameTag}>
                  {getFormattedName(status.name)} {!status.audio ? <MicOffIcon sx={{ fontSize: 16, color: '#ef4444', ml: 0.5 }} /> : ""}
                </div>
              </div>
            );
          })}

          {isTranscriptActive && interimTranscript && (
             <div style={{
                 position: 'absolute',
                 bottom: '24px',
                 left: '50%',
                 transform: 'translateX(-50%)',
                 background: 'rgba(0, 0, 0, 0.75)',
                 color: '#ffffff',
                 padding: '12px 24px',
                 borderRadius: '16px',
                 zIndex: 100,
                 fontSize: '18px',
                 fontWeight: 500,
                 backdropFilter: 'blur(12px)',
                 maxWidth: '80%',
                 textAlign: 'center',
                 pointerEvents: 'none',
                 boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                 letterSpacing: '0.5px'
             }}>
                 {interimTranscript}
             </div>
          )}
        </div>

        {chatVisible && (
          <div className={styles.chatPanel}>
             <div className={styles.chatHeader}>
                 <ChatIcon sx={{ color: '#6366f1' }} /> Meeting Chat
             </div>
             <div className={styles.chatMessages}>
                {messages.length === 0 && <div style={{ color: '#94a3b8', textAlign: 'center', marginTop: '20px', fontSize: '14px' }}>No messages yet...</div>}
                
                {messages.map((m, i) => {
                  const isMe = m.socketId === socketRef.current?.id;
                  const timeString = m.timestamp ? new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
                  
                  return (
                    <div key={i} className={`${styles.messageBubble} ${isMe ? styles.myMessage : styles.guestMessage}`}>
                      <div className={styles.messageHeader}>
                        <div className={styles.messageSender}>
                          {getFormattedName(m.sender)}
                        </div>
                        {timeString && <div className={styles.messageTime}>{timeString}</div>}
                      </div>
                      <div>{m.data}</div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
             </div>
             <form onSubmit={sendMessage} className={styles.chatInputForm}>
                <input 
                  type="text" 
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a message..."
                  maxLength={500}
                  className={styles.chatInput}
                />
                <button type="submit" className={styles.sendButton}>
                    Send
                </button>
             </form>
          </div>
        )}


      </div>

      <div className={styles.controlBar}>
        <IconButton
          onClick={toggleAudio}
          className={styles.controlBtn}
          sx={{
            width: 64, height: 64,
            background: audioEnabled ? "var(--layer-bg)" : "#ef4444",
            color: audioEnabled ? "var(--warm-beige)" : "#ffffff",
            boxShadow: audioEnabled ? "var(--shadow-soft)" : "0 4px 16px rgba(239, 68, 68, 0.4)",
            border: "1px solid var(--border-color)",
            backdropFilter: "blur(12px)",
            "&:hover": { 
              background: audioEnabled ? "var(--border-color)" : "#dc2626",
              transform: "translateY(-3px)"
            },
            transition: "all 0.3s ease"
          }}
        >
          {audioEnabled ? <MicIcon fontSize="large" /> : <MicOffIcon fontSize="large" />}
        </IconButton>

        <IconButton
          onClick={toggleVideo}
          sx={{
            width: 64, height: 64,
            background: videoEnabled ? "var(--layer-bg)" : "#ef4444",
            color: videoEnabled ? "var(--warm-beige)" : "#ffffff",
            boxShadow: videoEnabled ? "var(--shadow-soft)" : "0 4px 16px rgba(239, 68, 68, 0.4)",
            border: "1px solid var(--border-color)",
            backdropFilter: "blur(12px)",
            "&:hover": { 
               background: videoEnabled ? "var(--border-color)" : "#dc2626",
               transform: "translateY(-3px)"
            },
            transition: "all 0.3s ease"
          }}
        >
          {videoEnabled ? <VideocamIcon fontSize="large" /> : <VideocamOffIcon fontSize="large" />}
        </IconButton>

        <IconButton
          onClick={toggleScreenShare}
          sx={{
            width: 64, height: 64,
            background: isScreenSharing ? "var(--dusty-mauve)" : "var(--layer-bg)",
            color: isScreenSharing ? "#ffffff" : "var(--warm-beige)",
            boxShadow: isScreenSharing ? "0 4px 16px rgba(79, 70, 229, 0.4)" : "var(--shadow-soft)",
            border: "1px solid var(--border-color)",
            backdropFilter: "blur(12px)",
            "&:hover": { 
              background: isScreenSharing ? "#4338ca" : "var(--border-color)",
              transform: "translateY(-3px)"
            },
            transition: "all 0.3s ease"
          }}
        >
          {isScreenSharing ? <StopScreenShareIcon fontSize="large" /> : <ScreenShareIcon fontSize="large" />}
        </IconButton>

        <IconButton
          onClick={toggleTranscript}
          sx={{
            width: 64, height: 64,
            background: isTranscriptActive ? "var(--dusty-mauve)" : "var(--layer-bg)",
            color: isTranscriptActive ? "#ffffff" : "var(--warm-beige)",
            boxShadow: isTranscriptActive ? "0 4px 16px rgba(79, 70, 229, 0.4)" : "var(--shadow-soft)",
            border: "1px solid var(--border-color)",
            backdropFilter: "blur(12px)",
            "&:hover": { 
               background: isTranscriptActive ? "#4338ca" : "var(--border-color)",
               transform: "translateY(-3px)"
            },
            transition: "all 0.3s ease"
          }}
          title={isTranscriptActive ? "Stop Transcript" : "Start Transcript"}
        >
          {isTranscriptActive ? <ClosedCaptionIcon fontSize="large" /> : <ClosedCaptionOffIcon fontSize="large" />}
        </IconButton>

        <IconButton
          onClick={() => setHandRaised(prev => !prev)}
          sx={{
            width: 64, height: 64,
            background: handRaised ? "#fbbf24" : "var(--layer-bg)",
            color: handRaised ? "#1e293b" : "var(--warm-beige)",
            boxShadow: handRaised ? "0 4px 16px rgba(251, 191, 36, 0.4)" : "var(--shadow-soft)",
            border: "1px solid var(--border-color)",
            backdropFilter: "blur(12px)",
            "&:hover": { 
               background: handRaised ? "#f59e0b" : "var(--border-color)",
               transform: "translateY(-3px)"
            },
            transition: "all 0.3s ease",
            fontSize: "28px"
          }}
          title={handRaised ? "Lower Hand" : "Raise Hand"}
        >
          ✋
        </IconButton>

        <IconButton
          onClick={() => setChatVisible(!chatVisible)}
          sx={{
            width: 64, height: 64,
            background: chatVisible ? "var(--dusty-mauve)" : "var(--layer-bg)",
            color: chatVisible ? "#ffffff" : "var(--warm-beige)",
            boxShadow: chatVisible ? "0 4px 16px rgba(79, 70, 229, 0.4)" : "var(--shadow-soft)",
            border: "1px solid var(--border-color)",
            backdropFilter: "blur(12px)",
            "&:hover": { 
               background: chatVisible ? "#4338ca" : "var(--border-color)",
               transform: "translateY(-3px)"
            },
            transition: "all 0.3s ease"
          }}
          title="Toggle Chat"
        >
          <Badge badgeContent={unreadChatCount} color="error" max={9}>
            <ChatIcon fontSize="large" />
          </Badge>
        </IconButton>

        <Button
          variant="contained"
          className="global-btn"
          onClick={leaveCall}
          startIcon={<CallEndIcon />}
          sx={{
            background: "#ef4444",
            color: "white",
            fontWeight: 700,
            textTransform: "none",
            borderRadius: "16px",
            padding: "0 32px",
            height: 64,
            marginLeft: '8px',
            boxShadow: "0 4px 16px rgba(239, 68, 68, 0.4)",
            "&:hover": { 
                background: "#dc2626",
                transform: "translateY(-3px)",
                boxShadow: "0 8px 24px rgba(239, 68, 68, 0.5)"
            },
            transition: "all 0.3s ease"
          }}
        >
          Leave
        </Button>
      </div>
    </div>
  );
}