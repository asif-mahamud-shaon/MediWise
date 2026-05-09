"use client";

import { useEffect, useRef, useState } from "react";
import { FiMic, FiMicOff, FiVideo, FiVideoOff, FiPhoneOff, FiAlertTriangle } from "react-icons/fi";
import { useRouter } from "next/navigation";

// Dynamic import for Agora to avoid SSR issues
let AgoraRTC: any = null;

interface VideoCallProps {
  appId: string;
  channelName: string;
  localUserName: string;
  remoteUserName: string;
  callType: 'video' | 'audio';
  onEndCall: (status: 'ended' | 'missed', durationSeconds: number, autoLeave: boolean, finalCallType: 'video' | 'audio') => void;
}

export default function VideoCall({ appId, channelName, localUserName, remoteUserName, callType, onEndCall }: VideoCallProps) {
  const [joined, setJoined] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(callType === 'video');
  const [upgradedToVideo, setUpgradedToVideo] = useState(callType === 'video');
  const localVideoRef = useRef<HTMLDivElement>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<any>(null);
  const localTracksRef = useRef<any[]>([]);
  const joinTimeRef = useRef<number | null>(null);

  useEffect(() => {
    let isMounted = true;
    let localTracks: any[] = [];

    const initAgora = async () => {
      if (typeof window !== "undefined") {
        try {
          AgoraRTC = (await import("agora-rtc-sdk-ng")).default;
          
          // Initialize client
          const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
          clientRef.current = client;

          client.on("user-published", async (user: any, mediaType: string) => {
            if (!joinTimeRef.current) joinTimeRef.current = Date.now();
            if (mediaType === "video") setUpgradedToVideo(true);
            await client.subscribe(user, mediaType);
            if (mediaType === "video" && remoteVideoRef.current) {
              user.videoTrack.play(remoteVideoRef.current);
            }
            if (mediaType === "audio") {
              user.audioTrack.play();
            }
          });

          client.on("user-unpublished", (user: any) => {
            if (remoteVideoRef.current) {
              remoteVideoRef.current.innerHTML = "";
            }
            leaveCall(true);
          });



          // Fetch token from backend
          const response = await fetch(`http://localhost:5000/api/agora/token/${channelName}?role=publisher`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          
          if (!response.ok) {
            throw new Error('Failed to fetch Agora token');
          }
          
          const data = await response.json();
          const token = data.token;
          const uid = data.uid;

          if (!isMounted) return;

          // Join channel (using App ID and Token)
          await client.join(appId, channelName, token, uid);
          
          if (!isMounted) {
            client.leave();
            return;
          }
          
          // Create local tracks based on callType
          const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
          let videoTrack = null;
          
          if (callType === 'video') {
            videoTrack = await AgoraRTC.createCameraVideoTrack();
            localTracks = [audioTrack, videoTrack];
          } else {
            localTracks = [audioTrack];
          }
          
          if (!isMounted) {
            localTracks.forEach(track => {
              if (track) { track.stop(); track.close(); }
            });
            client.leave();
            return;
          }

          localTracksRef.current = localTracks;
          
          if (callType === 'video' && localVideoRef.current && videoTrack) {
            videoTrack.play(localVideoRef.current);
          }
          
          await client.publish(localTracks.filter(Boolean));
          setJoined(true);
          setErrorMsg(null);
        } catch (error: any) {
          console.error("Agora Error:", error);
          if (isMounted) {
            if (error?.name === 'NotAllowedError' || error?.message?.includes('Permission denied')) {
              setErrorMsg("Failed to join video call. Please ensure camera and microphone permissions are granted in your browser settings.");
            } else if (error?.name === 'NotReadableError' || error?.message?.includes('Device in use')) {
              setErrorMsg("Your camera or microphone is currently being used by another application. Please close it and try again.");
            } else {
              setErrorMsg(error.message || "An unexpected error occurred while trying to join the call.");
            }
          }
        }
      }
    };

    initAgora();

    return () => {
      isMounted = false;
      
      // Clean up tracks from ref
      if (localTracksRef.current && localTracksRef.current.length > 0) {
        localTracksRef.current.forEach((track: any) => {
          track.stop();
          track.close();
        });
        localTracksRef.current = [];
      }
      
      // Clean up tracks from local variable if they weren't assigned to ref yet
      if (localTracks && localTracks.length > 0) {
        localTracks.forEach((track: any) => {
          track.stop();
          track.close();
        });
        localTracks = [];
      }

      if (clientRef.current) {
        clientRef.current.leave();
      }
    };
  }, [appId, channelName]);

  const leaveCall = async (autoLeave = false) => {
    const durationSeconds = joinTimeRef.current ? Math.floor((Date.now() - joinTimeRef.current) / 1000) : 0;
    
    if (localTracksRef.current && localTracksRef.current.length > 0) {
      localTracksRef.current.forEach((track: any) => {
        track.stop();
        track.close();
      });
      localTracksRef.current = [];
    }
    if (clientRef.current) {
      await clientRef.current.leave();
    }
    setJoined(false);
    onEndCall(durationSeconds > 0 ? 'ended' : 'missed', durationSeconds, autoLeave, upgradedToVideo ? 'video' : 'audio');
  };

  const toggleMic = () => {
    if (localTracksRef.current[0]) {
      localTracksRef.current[0].setEnabled(!micOn);
      setMicOn(!micOn);
    }
  };

  const toggleVideo = async () => {
    if (videoOn) {
      if (localTracksRef.current[1]) {
        localTracksRef.current[1].setEnabled(false);
      }
      setVideoOn(false);
    } else {
      if (!localTracksRef.current[1]) {
        try {
          const videoTrack = await AgoraRTC.createCameraVideoTrack();
          localTracksRef.current[1] = videoTrack;
          if (localVideoRef.current) {
            videoTrack.play(localVideoRef.current);
          }
          if (clientRef.current) {
            await clientRef.current.publish(videoTrack);
          }
        } catch (error) {
          console.error("Failed to create camera track:", error);
          return;
        }
      } else {
        localTracksRef.current[1].setEnabled(true);
      }
      setUpgradedToVideo(true);
      setVideoOn(true);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 z-[100] flex flex-col">
      <div className="flex-1 relative p-4 flex gap-4">
        {errorMsg ? (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/80 backdrop-blur-sm">
            <div className="bg-white max-w-md w-full rounded-2xl shadow-2xl p-8 text-center border-t-4 border-red-500">
              <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiAlertTriangle className="text-3xl" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Permission Denied</h3>
              <p className="text-gray-600 mb-6">{errorMsg}</p>
              <button 
                onClick={onEndCall}
                className="w-full bg-gray-900 text-white font-semibold py-3 rounded-xl hover:bg-gray-800 transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        ) : null}

        {/* Remote Video (Big) */}
        <div 
          ref={remoteVideoRef} 
          className="flex-1 bg-black rounded-2xl overflow-hidden flex items-center justify-center relative shadow-2xl border border-gray-800"
        >
          {!joined && <p className="text-white animate-pulse">Connecting to {remoteUserName}...</p>}
          <p className="absolute bottom-4 left-4 text-white bg-black/50 px-3 py-1 rounded text-sm z-10">{remoteUserName}</p>
        </div>

        {/* Local Video (Small corner) - Only show if video was ever enabled or it's a video call */}
        {(upgradedToVideo || callType === 'video') && (
          <div 
            ref={localVideoRef} 
            className={`w-64 h-48 bg-gray-800 rounded-xl overflow-hidden absolute top-8 right-8 shadow-xl border-2 border-teal-500 z-10 ${!videoOn ? 'opacity-0' : 'opacity-100'}`}
          >
            <p className="absolute bottom-2 left-2 text-white bg-black/50 px-2 py-0.5 rounded text-xs z-10">{localUserName} (You)</p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="h-24 bg-gray-950 flex items-center justify-center space-x-6 pb-4">
        <button 
          onClick={toggleMic}
          className={`p-4 rounded-full transition-colors ${micOn ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}`}
        >
          {micOn ? <FiMic size={24} /> : <FiMicOff size={24} />}
        </button>

        <button 
          onClick={() => leaveCall(false)}
          className="p-4 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors shadow-lg shadow-red-900/50 px-8 flex items-center space-x-2"
        >
          <FiPhoneOff size={24} />
          <span className="font-semibold">End Call</span>
        </button>

        <button 
          onClick={toggleVideo}
          className={`p-4 rounded-full transition-colors ${videoOn ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}`}
        >
          {videoOn ? <FiVideo size={24} /> : <FiVideoOff size={24} />}
        </button>
      </div>
    </div>
  );
}
