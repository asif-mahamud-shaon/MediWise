"use client";

import { useState } from "react";
import { FiMessageSquare, FiX, FiSend, FiCpu } from "react-icons/fi";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function AIChatbot() {
  const { user, loading } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([
    {
      role: "ai",
      content: "Hello! I am MediWise AI. Tell me about your symptoms, and I will recommend the right department for you.",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await api.post("/ai/symptom-checker", { symptoms: userMessage });
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: response.data.advice },
      ]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: "Sorry, I am having trouble connecting to the medical database right now. Please try again later." },
      ]);
      } finally {
        setIsLoading(false);
      }
    };

    if (!loading && user && (user.role === 'admin' || user.role === 'doctor')) {
      return null;
    }

    return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 p-4 bg-teal-600 text-white rounded-full shadow-2xl hover:bg-teal-700 transition-all z-50 flex items-center justify-center animate-bounce ${isOpen ? 'hidden' : ''}`}
      >
        <FiCpu className="text-2xl" />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[350px] h-[500px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden border border-gray-100">
          {/* Header */}
          <div className="bg-teal-600 p-4 flex items-center justify-between text-white">
            <div className="flex items-center space-x-2">
              <FiCpu className="text-xl" />
              <h3 className="font-semibold text-lg">MediWise AI</h3>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-teal-500 p-1 rounded-md transition-colors">
              <FiX className="text-xl" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                  msg.role === "user"
                    ? "bg-teal-600 text-white rounded-br-none self-end"
                    : "bg-white text-gray-800 rounded-bl-none self-start shadow-sm border border-gray-100"
                }`}
                style={{ whiteSpace: 'pre-line' }}
              >
                {msg.content}
              </div>
            ))}
            {isLoading && (
              <div className="bg-white text-gray-800 p-3 rounded-2xl rounded-bl-none self-start shadow-sm border border-gray-100 flex space-x-2 items-center">
                <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <form onSubmit={sendMessage} className="p-3 bg-white border-t border-gray-100 flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your symptoms..."
              className="flex-1 bg-gray-100 text-sm p-3 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-3 bg-teal-600 text-white rounded-full hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <FiSend />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
