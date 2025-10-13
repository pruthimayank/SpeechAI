'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';

// Model components (we'll create these next)
function TextToVoiceModel() {
  const [script, setScript] = useState('');
  const [voice, setVoice] = useState('sarah');
  const [language, setLanguage] = useState('en-US');
  const [speed, setSpeed] = useState(1.0);
  const [pitch, setPitch] = useState(0);
  const [emotion, setEmotion] = useState('neutral');
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioGenerated, setAudioGenerated] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    // Simulate generation
    setTimeout(() => {
      setIsGenerating(false);
      setAudioGenerated(true);
    }, 2000);
  };

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left: Script Editor */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <input
              type="text"
              placeholder="Project Name: My YouTube Intro"
              className="text-lg font-semibold border-none outline-none flex-1 text-black"
            />
            <button className="text-gray-400 hover:text-gray-600">
              💾
            </button>
          </div>

          <textarea
            value={script}
            onChange={(e) => setScript(e.target.value)}
            placeholder="Type or paste your script here...
Welcome to my channel! Today we're discussing..."
            className="w-full h-96 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-black"
          />

          <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
            <span>Characters: {script.length} / 5,000</span>
            <span>Est. duration: ~{Math.ceil(script.length / 12)} seconds</span>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!script || isGenerating}
            className="w-full mt-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? 'Generating...' : 'Generate Voice'}
          </button>

          {audioGenerated && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-700 mb-2">Generated Audio</p>
              <div className="flex items-center space-x-4 bg-white p-4 rounded-lg">
                <button className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700">
                  Play
                </button>
                <div className="flex-1">
                  <div className="h-2 bg-gray-200 rounded-full">
                    <div className="h-2 bg-blue-600 rounded-full" style={{width: '30%'}}></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">0:12 / 0:25</p>
                </div>
              </div>
              <div className="flex space-x-2 mt-4">
                <button className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                  Download MP3
                </button>
                <button className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm">
                  Regenerate
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Settings */}
      <div className="space-y-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Voice Settings</h3>

          {/* Voice Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Choose Voice</label>
            <select
              value={voice}
              onChange={(e) => setVoice(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="sarah">Sarah - Professional Female</option>
              <option value="james">James - Deep Male</option>
              <option value="emma">Emma - Friendly</option>
              <option value="raj">Raj - Indian Accent</option>
            </select>
            <button className="text-xs text-blue-600 hover:underline mt-1">Preview</button>
          </div>

          {/* Language */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
              <option value="hi-IN">हिंदी (Hindi)</option>
              <option value="es-ES">Español (Spanish)</option>
              <option value="fr-FR">Français (French)</option>
            </select>
          </div>

          {/* Speed */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Speed: {speed.toFixed(1)}x
            </label>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Slow</span>
              <span>Fast</span>
            </div>
          </div>

          {/* Pitch */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pitch: {pitch > 0 ? '+' : ''}{pitch}
            </label>
            <input
              type="range"
              min="-5"
              max="5"
              step="1"
              value={pitch}
              onChange={(e) => setPitch(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>

          {/* Emotion */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Emotion</label>
            <select
              value={emotion}
              onChange={(e) => setEmotion(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="neutral">Neutral</option>
              <option value="happy">Happy / Excited</option>
              <option value="calm">Calm / Soothing</option>
              <option value="professional">Professional</option>
              <option value="dramatic">Dramatic</option>
            </select>
          </div>
        </div>

        {/* Usage */}
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <p className="text-sm font-medium text-gray-700 mb-2">Usage This Month</p>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">187,432 / 500,000 chars</span>
            <span className="text-gray-600">37%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full">
            <div className="h-2 bg-blue-600 rounded-full" style={{width: '37%'}}></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function VoiceToVoiceModel() {
  return (
    <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Voice Transformer</h2>
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4 font-bold">Voice Transform</div>
        <p>Voice-to-Voice transformation coming soon!</p>
        <p className="text-sm mt-2">Upload audio or record to transform voices</p>
      </div>
    </div>
  );
}

function VoiceToTextModel() {
  return (
    <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Transcription Studio</h2>
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4 font-bold">Transcription</div>
        <p>Voice-to-Text transcription coming soon!</p>
        <p className="text-sm mt-2">Upload podcasts, interviews, or meetings to transcribe</p>
      </div>
    </div>
  );
}

function TextToTextModel() {
  const [messages, setMessages] = useState<Array<{role: string; content: string}>>([
    { role: 'assistant', content: 'Hi! I\'m your AI writing assistant. I can help you write scripts, brainstorm ideas, or improve your content. What would you like to create today?' }
  ]);
  const [input, setInput] = useState('');
  const [model, setModel] = useState('chatgpt');

  const handleSend = () => {
    if (!input.trim()) return;
    
    setMessages([...messages, 
      { role: 'user', content: input },
      { role: 'assistant', content: 'This is a demo response. In the real app, this would be generated by the AI model you selected.' }
    ]);
    setInput('');
  };

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Chat Interface */}
      <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col" style={{height: 'calc(100vh - 200px)'}}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">AI Writing Assistant</h2>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-lg text-sm text-black  "
          >
            <option value="chatgpt">ChatGPT-4</option>
            <option value="gemini">Gemini Pro</option>
            <option value="claude">Claude</option>
            <option value="grok">Grok</option>
          </select>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-3xl ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-900'} rounded-2xl px-4 py-3`}>
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your message..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black  "
            />
            <button
              onClick={handleSend}
              className="px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
            >
              📤
            </button>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-3">Quick Templates</h3>
          <div className="space-y-2 text-black  ">
            {['YouTube Script', 'Podcast Outline', 'Blog Article', 'Social Post'].map((template) => (
              <button key={template} className="w-full text-left px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm transition-colors">
                {template}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-3">Style</h3>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-2 text-black  ">
            <option>Professional</option>
            <option>Casual</option>
            <option>Humorous</option>
            <option>Formal</option>
          </select>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-black  ">
            <option>Energetic</option>
            <option>Calm</option>
            <option>Motivational</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function StudioContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [selectedModel, setSelectedModel] = useState('text-to-voice');

  useEffect(() => {
    const modelParam = searchParams?.get('model');
    if (modelParam) {
      setSelectedModel(modelParam);
    }
  }, [searchParams]);

  const models = [
    { id: 'text-to-voice', name: 'Text-to-Voice', icon: 'TTS' },
    { id: 'voice-to-voice', name: 'Voice-to-Voice', icon: 'VTV' },
    { id: 'voice-to-text', name: 'Voice-to-Text', icon: 'STT' },
    { id: 'text-to-text', name: 'Text-to-Text', icon: 'TTT' },
  ];

  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
    router.push(`/studio?model=${modelId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2">
              <div className="text-2xl font-bold">{models.find(model => model.id === selectedModel)?.icon}</div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                SpeechAI
              </span>
            </Link>
            <span className="text-gray-400">|</span>
            <span className="font-medium text-gray-700">Studio</span>
          </div>

          <div className="flex items-center space-x-4">
            <button className="text-gray-600 hover:text-gray-900">
              🔔
            </button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                J
              </div>
              <span className="text-sm font-medium text-gray-700">John Doe</span>
            </div>
            <button className="text-gray-600 hover:text-gray-900">
              Settings
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen p-6">
          <nav className="space-y-2">
            <Link 
              href="/studio"
              className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <span>🏠</span>
              <span className="font-medium">Home</span>
            </Link>

            <div className="pt-4 pb-2">
              <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">AI Models</p>
            </div>

            {models.map((model) => (
              <button
                key={model.id}
                onClick={() => handleModelChange(model.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  selectedModel === model.id
                    ? 'bg-blue-50 text-blue-600 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="text-xl">{model.icon}</span>
                <span className="text-sm">{model.name}</span>
              </button>
            ))}

            <div className="pt-6 space-y-2">
              <Link 
                href="/projects"
                className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span>📁</span>
                <span className="text-sm">My Projects</span>
              </Link>
              <Link 
                href="/favorites"
                className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span>⭐</span>
                <span className="text-sm">Favorites</span>
              </Link>
              <Link 
                href="/usage"
                className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span>Stats</span>
                <span className="text-sm">Usage</span>
              </Link>
              <Link 
                href="/help"
                className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span>❓</span>
                <span className="text-sm">Help</span>
              </Link>
            </div>

            <div className="pt-6">
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-200">
                <p className="text-sm font-medium text-gray-900 mb-2">Usage Today</p>
                <p className="text-xs text-gray-600 mb-2">15 / 300 minutes</p>
                <div className="h-2 bg-gray-200 rounded-full mb-3">
                  <div className="h-2 bg-blue-600 rounded-full" style={{width: '5%'}}></div>
                </div>
                <Link 
                  href="/pricing"
                  className="block text-center py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-xs font-semibold hover:shadow-lg transition-all"
                >
                  Upgrade Plan
                </Link>
              </div>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {selectedModel === 'text-to-voice' && <TextToVoiceModel />}
          {selectedModel === 'voice-to-voice' && <VoiceToVoiceModel />}
          {selectedModel === 'voice-to-text' && <VoiceToTextModel />}
          {selectedModel === 'text-to-text' && <TextToTextModel />}
        </main>
      </div>
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <StudioContent />
    </Suspense>
  );
}

