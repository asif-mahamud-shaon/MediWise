"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import VideoCall from "@/components/VideoCall";
import { FiVideo } from "react-icons/fi";

export default function ConsultationPage() {
  const params = useParams();
  const router = useRouter();
  const [isInCall, setIsInCall] = useState(false);
  
  // The channel ID is taken from the URL
  const channelId = params.id as string;
  const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID || "8c929ac257c84df0a776e1d242de66aa";

  if (!channelId) {
    return <div>Invalid consultation room.</div>;
  }

  const handleEndCall = () => {
    setIsInCall(false);
    // Go back to previous page
    router.back();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      {!isInCall ? (
        <div className="bg-white max-w-md w-full rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiVideo className="text-4xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Telemedicine Room</h2>
          <p className="text-gray-500 mb-8">
            You are about to join the video consultation room: <span className="font-semibold text-teal-600">{channelId}</span>
          </p>
          
          <button
            onClick={() => setIsInCall(true)}
            className="w-full bg-teal-600 text-white font-semibold py-4 rounded-xl hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/30"
          >
            Join Video Call
          </button>
        </div>
      ) : (
        <VideoCall 
          appId={appId} 
          channelName={channelId} 
          onEndCall={handleEndCall} 
        />
      )}
    </div>
  );
}
