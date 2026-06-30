/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sparkles, Brain, Lightbulb, Compass, MessageSquare, Send, Mic, Volume2, VolumeX } from 'lucide-react';
import { CoachingNudge } from '../types';

interface ExecutionCoachProps {
  nudges: CoachingNudge[];
  onSendMessageToCoach: (message: string) => Promise<string>;
}

export default function ExecutionCoach({ nudges, onSendMessageToCoach }: ExecutionCoachProps) {
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'coach'; text: string; time: string }>>([
    {
      sender: 'coach',
      text: "Hello! I am your AI Execution Coach. I don't send passive reminder alerts. Instead, I apply behavioral science to eliminate procrastination. Let me know if you feel overwhelmed, or want to discuss structural strategies to tackle your deadlines!",
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Text-To-Speech (TTS) states
  const [speakingMsgIdx, setSpeakingMsgIdx] = useState<number | null>(null);

  // Speech-To-Text (STT) states
  const [isChatListening, setIsChatListening] = useState(false);
  const [chatSpeechError, setChatSpeechError] = useState<string | null>(null);

  // Stop any ongoing speech when unmounting
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text: string, idx: number) => {
    if (!window.speechSynthesis) return;

    if (speakingMsgIdx === idx) {
      window.speechSynthesis.cancel();
      setSpeakingMsgIdx(null);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => {
      setSpeakingMsgIdx(null);
    };
    utterance.onerror = () => {
      setSpeakingMsgIdx(null);
    };

    setSpeakingMsgIdx(idx);
    window.speechSynthesis.speak(utterance);
  };

  const startChatListening = () => {
    setChatSpeechError(null);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setChatSpeechError("Voice input not supported in this browser.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsChatListening(true);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'not-allowed') {
          setChatSpeechError("Microphone permission denied.");
        } else {
          setChatSpeechError(`Microphone error: ${event.error}`);
        }
        setIsChatListening(false);
      };

      recognition.onend = () => {
        setIsChatListening(false);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputText(prev => prev ? `${prev} ${transcript}` : transcript);
        }
      };

      recognition.start();
    } catch (e: any) {
      console.error(e);
      setChatSpeechError("Could not connect to microphone.");
      setIsChatListening(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = inputText;
    setInputText('');
    
    // Append user message
    setMessages(prev => [...prev, {
      sender: 'user',
      text: userMsg,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }]);

    setIsTyping(true);

    try {
      const coachReply = await onSendMessageToCoach(userMsg);
      setMessages(prev => [...prev, {
        sender: 'coach',
        text: coachReply,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (e) {
      setMessages(prev => [...prev, {
        sender: 'coach',
        text: "I'm processing your schedule constraints. To lower cognitive friction, I recommend breaking your primary milestone into a 15-minute low-friction task right now.",
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div id="execution-coach" className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 flex flex-col h-[700px] shadow-xl overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-indigo-400" />
          <h2 className="font-bold text-slate-100 tracking-wide text-sm uppercase">My Personal Coach</h2>
        </div>
        <span className="text-xs text-indigo-400 bg-indigo-950/50 border border-indigo-800/60 px-2.5 py-1 rounded-full font-mono font-medium flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" />
          Mindset Guide
        </span>
      </div>

      {/* Grid: Split nudges feed and chat console */}
      <div className="flex flex-col flex-1 gap-4 overflow-hidden">
        {/* Active Contextual Nudges */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase mb-2 block">Mindset Tips & Advice</span>
          
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {nudges.map((nudge) => {
              const isHighUrgency = nudge.urgency === 'high';

              return (
                <div
                  key={nudge.id}
                  className={`p-3.5 rounded-xl border flex flex-col gap-2 transition-all ${
                    isHighUrgency 
                      ? 'bg-red-500/5 border-red-500/20' 
                      : 'bg-indigo-500/5 border-indigo-500/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-indigo-300 font-mono flex items-center gap-1.5 bg-indigo-950/40 px-2.5 py-0.5 rounded-full border border-indigo-800/30">
                      <Lightbulb className="w-3.5 h-3.5 text-indigo-400" />
                      {nudge.scientificPrinciple}
                    </span>
                    <span className="text-[8px] text-slate-500 font-mono">
                      {new Date(nudge.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-xs text-slate-200 font-medium leading-relaxed">
                    "{nudge.message}"
                  </p>

                  <div className="text-[10px] text-slate-500 leading-normal border-t border-slate-900/60 pt-2 flex items-start gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />
                    <span>{nudge.description}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Coach Chat Integration */}
        <div className="flex-1 flex flex-col border-t border-slate-800/50 pt-4 overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Chat with My Coach</span>
            {chatSpeechError && (
              <span className="text-[9px] text-amber-400 font-mono animate-pulse">
                ⚠️ {chatSpeechError}
              </span>
            )}
          </div>
          
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 mb-3 bg-slate-950/30 rounded-xl p-3 border border-slate-900 flex flex-col">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-2xl p-2.5 text-xs leading-normal relative ${
                  m.sender === 'user'
                    ? 'self-end bg-indigo-600 text-white rounded-tr-none'
                    : 'self-start bg-slate-900 border border-slate-800/80 text-slate-200 rounded-tl-none'
                }`}
              >
                <div>{m.text}</div>
                <div className="flex items-center justify-between mt-1 border-t border-slate-800/30 pt-1">
                  {m.sender === 'coach' && (
                    <button
                      type="button"
                      onClick={() => speakText(m.text, idx)}
                      className={`flex items-center gap-1.5 text-[8px] font-bold font-mono transition-all hover:scale-105 ${
                        speakingMsgIdx === idx ? 'text-amber-400 animate-pulse' : 'text-indigo-400 hover:text-indigo-300'
                      }`}
                      title={speakingMsgIdx === idx ? "Stop read aloud" : "Read reply aloud"}
                    >
                      {speakingMsgIdx === idx ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                      <span>{speakingMsgIdx === idx ? 'Playing...' : 'Speak Reply'}</span>
                    </button>
                  )}
                  <div className="text-[8px] text-slate-500 text-right font-mono ml-auto">{m.time}</div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="self-start bg-slate-900 border border-slate-800/80 rounded-2xl p-2.5 text-xs text-slate-400 rounded-tl-none animate-pulse">
                Coach is thinking...
              </div>
            )}
          </div>
 
          {/* Form input */}
          <form onSubmit={handleSend} className="flex gap-2 items-center">
            <button
              type="button"
              onClick={startChatListening}
              className={`p-2.5 rounded-xl border text-xs font-mono transition-all shrink-0 flex items-center justify-center ${
                isChatListening
                  ? 'bg-red-950/40 text-red-400 border-red-500/40 animate-pulse font-bold'
                  : 'bg-slate-950 text-slate-400 border-slate-800/80 hover:text-slate-200 hover:border-slate-700'
              }`}
              title="Speak message to Coach"
            >
              <Mic className={`w-4 h-4 ${isChatListening ? 'text-red-500' : ''}`} />
            </button>

            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder={isChatListening ? "Listening... Speak clearly now!" : "Message coach about procrastination blocks..."}
              className="flex-1 bg-slate-950 text-slate-200 border border-slate-800/80 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500/40 font-mono"
            />
            <button
              type="submit"
              disabled={isTyping || !inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-xl border border-indigo-500/30 transition-all shrink-0 flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
