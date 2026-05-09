"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import IncomingCallModal from './IncomingCallModal';
import VideoCall from './VideoCall';

const generateChannelName = (id1: string, id2: string) => {
  if (!id1 || !id2) return 'default-channel';
  const short1 = id1.replace(/-/g, '').substring(0, 15);
  const short2 = id2.replace(/-/g, '').substring(0, 15);
  return short1 > short2 ? `${short1}-${short2}` : `${short2}-${short1}`;
};

export default function GlobalCallListener() {
  const { user } = useAuth();
  const [incomingCall, setIncomingCall] = useState<any>(null);
  const [activeCallId, setActiveCallId] = useState<string | null>(null);
  
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [callType, setCallType] = useState<'video' | 'audio'>('video');
  const [remoteUser, setRemoteUser] = useState<any>(null);

  useEffect(() => {
    if (!user) return;

    let intervalId: NodeJS.Timeout;

    const checkCalls = async () => {
      // Don't poll for incoming calls if we are already in one globally
      if (isVideoCallActive) return;

      try {
        const response = await api.get('/chat/conversations');
        const conversations = response.data?.conversations || [];

        const incoming = conversations.find((c: any) => 
          c.lastMessage?.startsWith('[CALL_INVITE]') && 
          c.lastMessageSenderId !== user.id
        );

        if (incoming && incoming.id !== activeCallId) {
          setIncomingCall(incoming);
          setActiveCallId(incoming.id);
        } else if (!incoming) {
          setIncomingCall(null);
          setActiveCallId(null);
        }
      } catch (error) {
        console.error("Error polling for calls:", error);
      }
    };

    intervalId = setInterval(checkCalls, 3000);
    checkCalls();

    return () => clearInterval(intervalId);
  }, [user, activeCallId, isVideoCallActive]);

  // Handle call auto-close if the caller cancels before we accept
  useEffect(() => {
    if (!user || !incomingCall || isVideoCallActive) return;

    const checkCancel = async () => {
      try {
        const response = await api.get('/chat/conversations');
        const conversations = response.data?.conversations || [];
        const currentConv = conversations.find((c: any) => c.id === incomingCall.id);
        
        // If the caller sent [CALL_MISSED] or [CALL_ENDED], it means they hung up
        if (currentConv && currentConv.lastMessage?.startsWith('[CALL_MISSED]')) {
          setIncomingCall(null);
        }
      } catch (error) {
        console.error(error);
      }
    };

    const interval = setInterval(checkCancel, 3000);
    return () => clearInterval(interval);
  }, [user, incomingCall, isVideoCallActive]);

  const handleDecline = async (callData: any) => {
    setIncomingCall(null);
    try {
      const formData = new FormData();
      formData.append('receiverId', callData.id);
      formData.append('content', '[CALL_MISSED]|' + callData.lastMessage.split('|')[1]);
      await api.post('/chat/send', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAccept = (callData: any) => {
    setIncomingCall(null);
    setRemoteUser(callData);
    setCallType(callData.lastMessage.split('|')[1] as 'video' | 'audio');
    setIsVideoCallActive(true);
  };

  if (!user) return null;

  return (
    <>
      {incomingCall && !isVideoCallActive && (
        <IncomingCallModal 
          callerName={incomingCall.name}
          callType={incomingCall.lastMessage.split('|')[1] as 'video' | 'audio'}
          onAccept={() => handleAccept(incomingCall)}
          onDecline={() => handleDecline(incomingCall)}
        />
      )}

      {isVideoCallActive && remoteUser && (
        <VideoCall 
          appId={process.env.NEXT_PUBLIC_AGORA_APP_ID || "8c929ac257c84df0a776e1d242de66aa"}
          channelName={generateChannelName(user.id, remoteUser.id)}
          localUserName={user.name}
          remoteUserName={remoteUser.name}
          callType={callType}
          onEndCall={async (status, durationSeconds, autoLeave, finalCallType) => {
            setIsVideoCallActive(false);
            setActiveCallId(null); // allow future calls from this person
            
            if (!autoLeave) {
              try {
                const formData = new FormData();
                formData.append('receiverId', remoteUser.id);
                const prefix = status === 'missed' ? '[CALL_MISSED]' : '[CALL_ENDED]';
                formData.append('content', `${prefix}|${finalCallType}|${durationSeconds}`);
                await api.post('/chat/send', formData, {
                  headers: { 'Content-Type': 'multipart/form-data' }
                });
              } catch (e) { console.error(e); }
            }
            
            setTimeout(() => setRemoteUser(null), 500); // small delay to prevent remount flicker
          }}
        />
      )}
    </>
  );
}
