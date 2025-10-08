'use client';

import { useState, useEffect } from 'react';

export default function VoiceAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    // Show after 2 seconds on homepage
    const timer = setTimeout(() => {
      // Auto-open hint
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleStartListening = () => {
    setIsListening(true);
    setTranscript('');
    setResponse('');
    
    // Simulate voice recognition (replace with real implementation)
    setTimeout(() => {
      setTranscript('What are your pricing plans?');
      setIsListening(false);
      
      // Simulate AI response
      setTimeout(() => {
        setIsSpeaking(true);
        setResponse('We offer three plans: Free for $0/month with 10 minutes, Creator for $19/month with 5 hours, and Pro for $49/month with 25 hours. All plans include access to all our AI models!');
        
        setTimeout(() => {
          setIsSpeaking(false);
        }, 3000);
      }, 1000);
    }, 2000);
  };

  const handleStopListening = () => {
    setIsListening(false);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full shadow-2xl transition-all duration-300 flex items-center justify-center ${
          isOpen 
            ? 'bg-red-500 hover:bg-red-600' 
            : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-blue-500/50'
        } ${isListening ? 'animate-pulse' : ''}`}
      >
        {isOpen ? (
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}
      </button>

      {/* Pulse Ring when listening */}
      {isListening && !isOpen && (
        <div className="fixed bottom-6 right-6 z-40 w-16 h-16">
          <div className="absolute inset-0 rounded-full bg-blue-400 opacity-75 animate-ping"></div>
          <div className="absolute inset-0 rounded-full bg-blue-400 opacity-50 animate-ping" style={{animationDelay: '0.5s'}}></div>
        </div>
      )}

      {/* Voice Assistant Modal */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  🎙️
                </div>
                <div>
                  <h3 className="font-semibold">SpeechAI Assistant</h3>
                  <p className="text-xs text-white/80">Ask me anything!</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
            {/* Initial State */}
            {!transcript && !response && (
              <div className="text-center py-8">
                <div className="text-6xl mb-4">👋</div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">
                  Hi! I&apos;m your AI assistant
                </h4>
                <p className="text-sm text-gray-600 mb-6">
                  Click the microphone to ask me about our features, pricing, or anything else!
                </p>
                <div className="space-y-2">
                  <button className="w-full text-left px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700 transition-colors">
                    💰 &quot;What are your pricing plans?&quot;
                  </button>
                  <button className="w-full text-left px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700 transition-colors">
                    🎤 &quot;How does voice cloning work?&quot;
                  </button>
                  <button className="w-full text-left px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700 transition-colors">
                    🌍 &quot;Which languages do you support?&quot;
                  </button>
                </div>
              </div>
            )}

            {/* Transcript */}
            {transcript && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                  👤
                </div>
                <div className="flex-1 bg-gray-100 rounded-lg p-3">
                  <p className="text-sm text-gray-900">{transcript}</p>
                </div>
              </div>
            )}

            {/* Response */}
            {response && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  🤖
                </div>
                <div className="flex-1 bg-blue-50 rounded-lg p-3">
                  <p className="text-sm text-gray-900">{response}</p>
                  {isSpeaking && (
                    <div className="flex items-center space-x-1 mt-2">
                      <div className="w-1 h-3 bg-blue-600 rounded-full animate-pulse"></div>
                      <div className="w-1 h-4 bg-blue-600 rounded-full animate-pulse" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-1 h-3 bg-blue-600 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                      <span className="text-xs text-gray-500 ml-2">Speaking...</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Listening State */}
            {isListening && (
              <div className="text-center py-4">
                <div className="inline-flex space-x-1 mb-2">
                  <div className="w-2 h-8 bg-blue-600 rounded-full animate-pulse"></div>
                  <div className="w-2 h-12 bg-purple-600 rounded-full animate-pulse" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-10 bg-blue-600 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                  <div className="w-2 h-14 bg-purple-600 rounded-full animate-pulse" style={{animationDelay: '0.3s'}}></div>
                  <div className="w-2 h-8 bg-blue-600 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                </div>
                <p className="text-sm text-gray-600">Listening...</p>
              </div>
            )}
          </div>

          {/* Footer / Mic Button */}
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <button
              onClick={isListening ? handleStopListening : handleStartListening}
              disabled={isSpeaking}
              className={`w-full py-3 rounded-full font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
                isListening
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : isSpeaking
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-lg text-white'
              }`}
            >
              {isListening ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10h6v4H9z" />
                  </svg>
                  <span>Stop</span>
                </>
              ) : isSpeaking ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span>Speaking...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                  <span>Click to Speak</span>
                </>
              )}
            </button>
            <p className="text-xs text-center text-gray-500 mt-2">
              Powered by SpeechAI
            </p>
          </div>
        </div>
      )}
    </>
  );
}

