import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { BotIcon, UserIcon, SendIcon, BackIcon, MicrophoneIcon, LightbulbIcon } from './icons';
import { useTranslations } from '../hooks/useTranslations';

interface ChatScreenProps {
  chatHistory: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  error: string | null;
  onBack: () => void;
  onSuggestQuestion: () => void;
  topicName: string;
}

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const recognitionIsSupported = !!SpeechRecognition;

export const ChatScreen: React.FC<ChatScreenProps> = ({ chatHistory, onSendMessage, isLoading, error, onBack, onSuggestQuestion, topicName }) => {
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const t = useTranslations();

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isLoading]);
  
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleToggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!recognitionIsSupported) {
      alert("Sorry, your browser doesn't support voice recognition.");
      return;
    }

    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };
      
      recognitionRef.current = recognition;
    }

    recognitionRef.current.start();
    setIsRecording(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="w-full max-w-3xl h-[85vh] flex flex-col bg-black/60 rounded-2xl shadow-2xl backdrop-blur-lg border border-white/10 overflow-hidden">
      <header className="flex items-center p-4 border-b border-white/10 shrink-0">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10 transition-colors">
          <BackIcon className="w-6 h-6 text-white" />
        </button>
        <div className="flex-grow text-center">
          <h2 className="text-xl font-bold text-white">{topicName}</h2>
          <p className="text-sm text-green-400">{t.chatOnline}</p>
        </div>
        <div className="w-10"></div>
      </header>

      <main className="flex-grow p-4 md:p-6 overflow-y-auto">
        <div className="space-y-6">
          {chatHistory.map((msg, index) => (
            <div key={index} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'model' && <BotIcon className="w-8 h-8 text-amber-400 shrink-0 mt-1" />}
              <div className={`flex flex-col gap-2 max-w-md ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`px-4 py-3 rounded-2xl ${
                    msg.role === 'user' ? 'bg-amber-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
                {msg.images && msg.images.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 w-full">
                        {msg.images.map((img, i) => (
                            <img key={i} src={img} alt="Generated image" className="rounded-lg object-cover w-full h-auto" />
                        ))}
                    </div>
                )}
              </div>
              {msg.role === 'user' && <UserIcon className="w-8 h-8 text-white bg-gray-600 rounded-full p-1 shrink-0 mt-1" />}
            </div>
          ))}
          {isLoading && chatHistory[chatHistory.length - 1]?.role === 'user' && (
             <div className="flex items-start gap-4">
               <BotIcon className="w-8 h-8 text-amber-400 shrink-0 mt-1" />
               <div className="px-4 py-3 rounded-2xl bg-gray-700 text-gray-200 rounded-bl-none">
                 <div className="flex items-center gap-2">
                   <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-0"></span>
                   <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></span>
                   <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-300"></span>
                 </div>
               </div>
             </div>
          )}
          <div ref={chatEndRef}></div>
        </div>
      </main>

      {chatHistory.length > 0 && chatHistory[chatHistory.length - 1].role === 'model' && !isLoading && (
        <div className="px-4 pb-3 text-center">
          <button
            onClick={onSuggestQuestion}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-amber-300 bg-amber-900/50 border border-amber-500/30 rounded-full hover:bg-amber-900/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LightbulbIcon className="w-5 h-5" />
            {t.suggestQuestion}
          </button>
        </div>
      )}

      <footer className="p-4 bg-black/30 border-t border-white/10 shrink-0">
        <form onSubmit={handleSubmit} className="flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isRecording ? t.chatListening : t.chatPlaceholder}
            className="w-full bg-gray-800/50 text-white placeholder-gray-400 rounded-lg px-4 py-3 border border-gray-600 focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
            disabled={isLoading && !isRecording}
          />
          {recognitionIsSupported && (
            <button
              type="button"
              onClick={handleToggleRecording}
              disabled={isLoading}
              className={`p-3 rounded-lg transition-colors shrink-0 disabled:opacity-50 ${
                isRecording 
                  ? 'bg-red-600 text-white animate-pulse' 
                  : 'bg-gray-700 text-white hover:bg-gray-600'
              }`}
              aria-label={isRecording ? t.stopRecording : t.startRecording}
            >
              <MicrophoneIcon className="w-6 h-6" />
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-amber-500 text-gray-900 font-bold rounded-lg p-3 disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-amber-400 transition-all duration-300 shrink-0"
          >
            <SendIcon className="w-6 h-6" />
          </button>
        </form>
        {error && <p className="text-red-400 mt-2 text-center text-sm">{error}</p>}
      </footer>
    </div>
  );
};