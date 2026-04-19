/**
 * CharacterChat — Conversational interface with historical characters
 *
 * Features:
 * - Text input with AI-powered responses (via AI Gateway)
 * - TTS audio playback for character responses
 * - Voice input via Web Speech Recognition
 * - Typing indicator with ink-wash animation
 * - Persistent conversation history per character
 */
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Character } from '@/data/characters';

const PREMIUM_EASE = [0.5, 0, 0.3, 1] as const;

// ═══════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  /** Whether TTS is currently playing for this message */
  speaking?: boolean;
}

interface ConversationState {
  messages: ChatMessage[];
  isTyping: boolean;
  isSpeaking: boolean;
  isListening: boolean;
}

// ═══════════════════════════════════════════════════
// localStorage persistence for chat history
// ═══════════════════════════════════════════════════

const CHAT_STORAGE_KEY = 'huayun_dh_chat_';

function loadHistory(characterId: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY + characterId);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch { return []; }
}

function saveHistory(characterId: string, messages: ChatMessage[]) {
  try {
    // Keep last 50 messages per character
    const trimmed = messages.slice(-50);
    localStorage.setItem(CHAT_STORAGE_KEY + characterId, JSON.stringify(trimmed));
  } catch { /* ignore */ }
}

// ═══════════════════════════════════════════════════
// TTS Hook — Web Speech Synthesis
// ═══════════════════════════════════════════════════

function useTTS() {
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (!('speechSynthesis' in window)) return;

    // Cancel previous
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.85;
    utterance.pitch = 1;

    // Try to find a Chinese voice
    const voices = window.speechSynthesis.getVoices();
    const zhVoice = voices.find(v => v.lang.startsWith('zh')) || voices[0];
    if (zhVoice) utterance.voice = zhVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => { setIsSpeaking(false); onEnd?.(); };
    utterance.onerror = () => { setIsSpeaking(false); };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, []);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => { window.speechSynthesis.cancel(); };
  }, []);

  return { speak, stop, isSpeaking };
}

// ═══════════════════════════════════════════════════
// Voice Input Hook — Web Speech Recognition
// ═══════════════════════════════════════════════════

function useVoiceInput(onResult: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const startListening = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = 'zh-CN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) onResult(transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  }, [onResult]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  return { isListening, startListening, stopListening };
}

// ═══════════════════════════════════════════════════
// AI Chat API
// ═══════════════════════════════════════════════════

async function sendChatMessage(
  character: Character,
  messages: { role: string; content: string }[],
): Promise<string> {
  const apiKey = (import.meta as any).env?.VITE_AI_API_KEY || '';
  const endpoint = (import.meta as any).env?.VITE_AI_API_URL || '/api/chat/completions';

  const systemPrompt = `${character.persona}\n\n重要规则：\n1. 始终以第一人称（"我"）回答，保持角色身份\n2. 回答简洁有力，一般不超过100字\n3. 可以适当引用自己的诗词或名言\n4. 使用古今结合的语言风格，让现代人能理解\n5. 展现人物性格特点`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.slice(-10), // Last 10 messages for context
        ],
        max_tokens: 300,
        temperature: 0.8,
      }),
    });

    if (!response.ok) throw new Error('API error');
    const data = await response.json();
    return data.choices?.[0]?.message?.content || '（沉默片刻）';
  } catch {
    // Fallback: use character's quote or a generic response
    const fallbacks = [
      `「${character.quote}」`,
      `此刻我想起了这句话："${character.quote}"`,
      `作为${character.title}，${character.description}`,
      `你可知我${character.name}的故事？${character.longDesc.slice(0, 60)}...`,
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }
}

// ═══════════════════════════════════════════════════
// Sub-components
// ═══════════════════════════════════════════════════

function TypingIndicator({ color, characterName }: { color: string; characterName: string }) {
  return (
    <motion.div className="flex items-center gap-2.5 px-4 py-3"
      initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      {/* Ink brush stroke animation */}
      <div className="flex items-center gap-1">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="rounded-full"
            style={{ backgroundColor: color, width: 3 + i, height: 3 + i }}
            animate={{
              y: [0, -8, 0],
              opacity: [0.2, 0.9, 0.2],
              scale: [1, 1.3, 1],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
      <motion.span
        className="text-xs"
        style={{ fontFamily: "'LXGW WenKai', serif", color }}
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        {characterName}正在思索...
      </motion.span>
    </motion.div>
  );
}

function MessageBubble({
  msg,
  character,
  onSpeak,
  isSpeaking,
}: {
  msg: ChatMessage;
  character: Character;
  onSpeak: (text: string) => void;
  isSpeaking: boolean;
}) {
  const isUser = msg.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97, filter: isUser ? 'blur(0px)' : 'blur(3px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.35, ease: PREMIUM_EASE }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}
    >
      {/* Character avatar for assistant messages */}
      {!isUser && (
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 mr-2.5 mt-1"
          style={{
            background: character.bgGradient,
            border: `1px solid ${character.accentColor}40`,
          }}
        >
          <span
            className="text-sm"
            style={{ fontFamily: "'Ma Shan Zheng', cursive", color: character.accentColor }}
          >
            {character.representChar}
          </span>
        </div>
      )}

      <div className={`max-w-[80%] ${isUser ? 'order-first' : ''}`}>
        <div
          className={`relative px-4 py-2.5 rounded-2xl overflow-hidden ${
            isUser
              ? 'rounded-br-md'
              : 'rounded-bl-md'
          }`}
          style={{
            background: isUser
              ? 'linear-gradient(135deg, #7F3222, #9A4030)'
              : 'rgba(255,255,255,0.06)',
            border: isUser
              ? 'none'
              : `1px solid ${character.accentColor}20`,
            color: isUser ? '#E8E3D1' : '#E8E3D1',
          }}
        >
          {/* Faint character stamp watermark on assistant messages */}
          {!isUser && (
            <span className="absolute -right-1 -bottom-2 text-4xl pointer-events-none select-none"
              style={{ fontFamily: "'Ma Shan Zheng', cursive", color: character.accentColor, opacity: 0.04 }}>
              {character.representChar}
            </span>
          )}
          <p
            className="text-sm leading-relaxed relative z-10"
            style={{ fontFamily: "'LXGW WenKai', serif" }}
          >
            {msg.content}
          </p>
        </div>

        {/* TTS button for assistant messages */}
        {!isUser && (
          <div className="flex items-center gap-2 mt-1 ml-1">
            <button
              type="button"
              onClick={() => onSpeak(msg.content)}
              className="flex items-center gap-1 text-[10px] opacity-40 hover:opacity-80 transition-opacity"
              style={{ color: character.accentColor, fontFamily: "'LXGW WenKai', serif" }}
            >
              {isSpeaking ? (
                <>
                  <SpeakingBars color={character.accentColor} />
                  <span>朗读中</span>
                </>
              ) : (
                <>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                  <span>朗读</span>
                </>
              )}
            </button>
            <span className="text-[9px] opacity-25" style={{ color: '#E8E3D1' }}>
              {new Date(msg.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function SpeakingBars({ color }: { color: string }) {
  return (
    <div className="flex items-end gap-[2px] h-3">
      {[0, 1, 2, 3].map(i => (
        <motion.div
          key={i}
          className="w-[2px] rounded-full"
          style={{ backgroundColor: color }}
          animate={{ height: [4, 10, 4] }}
          transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

function VoiceInputButton({
  isListening,
  onStart,
  onStop,
  color,
}: {
  isListening: boolean;
  onStart: () => void;
  onStop: () => void;
  color: string;
}) {
  return (
    <button
      type="button"
      onClick={isListening ? onStop : onStart}
      className="relative w-10 h-10 rounded-full flex items-center justify-center transition-all"
      style={{
        backgroundColor: isListening ? `${color}30` : 'rgba(255,255,255,0.06)',
        border: `1px solid ${isListening ? color : 'rgba(255,255,255,0.1)'}`,
      }}
    >
      {isListening && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ border: `2px solid ${color}` }}
          animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={isListening ? color : '#E8E3D1'} strokeWidth="2" opacity={isListening ? 1 : 0.5}>
        <rect x="9" y="1" width="6" height="14" rx="3" />
        <path d="M5 10a7 7 0 0 0 14 0" />
        <line x1="12" y1="17" x2="12" y2="21" />
        <line x1="8" y1="21" x2="16" y2="21" />
      </svg>
    </button>
  );
}

// ═══════════════════════════════════════════════════
// Main Chat Component
// ═══════════════════════════════════════════════════

export default function CharacterChat({
  character,
  onClose,
}: {
  character: Character;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadHistory(character.id));
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const tts = useTTS();
  const voice = useVoiceInput(useCallback((text: string) => {
    setInput(text);
    // Auto-send voice input
    setTimeout(() => handleSend(text), 300);
  }, []));

  // Save history on change
  useEffect(() => {
    saveHistory(character.id, messages);
  }, [messages, character.id]);

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  // Initial greeting if no messages
  useEffect(() => {
    if (messages.length === 0) {
      const greeting: ChatMessage = {
        id: 'greeting-' + Date.now(),
        role: 'assistant',
        content: `在下${character.name}，${character.title}。「${character.quote}」——你有何事要与我对话？`,
        timestamp: Date.now(),
      };
      setMessages([greeting]);
    }
  }, [character.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSend = useCallback(async (textOverride?: string) => {
    const text = (textOverride || input).trim();
    if (!text || isTyping) return;

    const userMsg: ChatMessage = {
      id: 'u-' + Date.now(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Build context for AI
    const context = [...messages, userMsg].slice(-10).map(m => ({
      role: m.role,
      content: m.content,
    }));

    const reply = await sendChatMessage(character, context);

    const assistantMsg: ChatMessage = {
      id: 'a-' + Date.now(),
      role: 'assistant',
      content: reply,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, assistantMsg]);
    setIsTyping(false);

    // Auto TTS for character response
    tts.speak(reply);
  }, [input, isTyping, messages, character, tts]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearHistory = () => {
    setMessages([]);
    localStorage.removeItem(CHAT_STORAGE_KEY + character.id);
  };

  // Character-specific quick prompts
  const quickPrompts = useMemo(() => {
    const base = [
      character.poems.length > 0 ? `请吟诵「${character.poems[0].title}」` : `讲讲你最难忘的经历`,
      `${character.name}，你的一生经历了什么？`,
      character.category === 'wenren'
        ? `你最满意的作品是哪一篇？`
        : `你最引以为傲的战役是哪一场？`,
      `如果穿越到2026年，你最想做什么？`,
    ];
    return base;
  }, [character]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: 20, filter: 'blur(3px)' }}
      transition={{ duration: 0.4, ease: PREMIUM_EASE }}
      className="rounded-3xl overflow-hidden flex flex-col"
      style={{
        background: 'linear-gradient(180deg, rgba(15,10,5,0.98), rgba(10,6,3,0.98))',
        border: `1px solid ${character.accentColor}25`,
        boxShadow: `0 20px 60px rgba(0,0,0,0.6), inset 0 1px 0 ${character.accentColor}15`,
        height: 'min(560px, 70vh)',
        maxWidth: '100%',
      }}
    >
      {/* Immersive Header */}
      <div
        className="flex items-center gap-3 px-5 py-4 shrink-0 relative overflow-hidden"
        style={{
          borderBottom: `1px solid ${character.accentColor}15`,
          background: `linear-gradient(135deg, ${character.accentColor}10, rgba(15,10,5,0.95) 60%, ${character.accentColor}05)`,
        }}
      >
        {/* Decorative seal watermark in header */}
        <span className="absolute -right-2 top-1/2 -translate-y-1/2 text-6xl pointer-events-none select-none"
          style={{ fontFamily: "'Ma Shan Zheng', cursive", color: character.accentColor, opacity: 0.04 }}>
          {character.representChar}
        </span>
        <motion.div
          className="w-10 h-10 rounded-full flex items-center justify-center relative"
          style={{
            background: character.bgGradient,
            border: `1px solid ${character.accentColor}40`,
          }}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: PREMIUM_EASE }}
        >
          <span
            className="text-lg"
            style={{ fontFamily: "'Ma Shan Zheng', cursive", color: character.accentColor }}
          >
            {character.representChar}
          </span>
          {/* Online pulse indicator */}
          <motion.div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: '#4ade80', border: '2px solid rgba(10,6,3,0.98)' }}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
        </motion.div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="text-lg font-normal"
              style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1' }}
            >
              {character.name}
            </span>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: `${character.accentColor}15`,
                border: `1px solid ${character.accentColor}30`,
                color: character.accentColor,
                fontFamily: "'LXGW WenKai', serif",
              }}
            >
              {character.title}
            </span>
          </div>
          <div
            className="text-[10px] opacity-35 flex items-center gap-2"
            style={{ fontFamily: "'LXGW WenKai', serif", color: '#E8E3D1' }}
          >
            <span>{character.dynasty}朝 · {character.years}</span>
            {messages.length > 1 && (
              <motion.span className="px-1.5 py-0.5 rounded-full"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}>
                {messages.length}条对话
              </motion.span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 relative z-10">
          {/* Clear history */}
          <button
            type="button"
            onClick={handleClearHistory}
            className="text-[10px] px-2 py-1 rounded-lg opacity-30 hover:opacity-60 transition-opacity"
            style={{
              border: '1px solid rgba(232,227,209,0.1)',
              color: '#E8E3D1',
              fontFamily: "'LXGW WenKai', serif",
            }}
          >
            清空
          </button>
          {/* Close */}
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full opacity-40 hover:opacity-80 transition-opacity"
            style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#E8E3D1" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-1 scrollbar-hide"
      >
        {messages.map(msg => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            character={character}
            onSpeak={tts.speak}
            isSpeaking={tts.isSpeaking}
          />
        ))}
        {isTyping && <TypingIndicator color={character.accentColor} characterName={character.name} />}

        {/* Quick prompts — show when few messages */}
        {messages.length <= 1 && !isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="flex flex-wrap gap-2 mt-4 justify-center"
          >
            {quickPrompts.map((prompt, i) => (
              <motion.button
                type="button"
                key={prompt}
                onClick={() => handleSend(prompt)}
                className="text-xs px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5"
                style={{
                  backgroundColor: `${character.accentColor}08`,
                  border: `1px solid ${character.accentColor}20`,
                  color: `${character.accentColor}`,
                  fontFamily: "'LXGW WenKai', serif",
                }}
                initial={{ opacity: 0, y: 8, filter: 'blur(2px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ delay: 0.6 + i * 0.1, duration: 0.3, ease: PREMIUM_EASE }}
                whileHover={{ scale: 1.03, backgroundColor: `${character.accentColor}18`, borderColor: `${character.accentColor}40` }}
                whileTap={{ scale: 0.97 }}
              >
                <span style={{ opacity: 0.5 }}>{i === 0 ? '诗' : i === 1 ? '史' : i === 2 ? '艺' : '奇'}</span>
                {prompt}
              </motion.button>
            ))}
          </motion.div>
        )}
      </div>

      {/* Input area */}
      <div
        className="shrink-0 px-4 py-3"
        style={{ borderTop: `1px solid ${character.accentColor}10` }}
      >
        <div className="flex items-center gap-2">
          {/* Voice input */}
          <VoiceInputButton
            isListening={voice.isListening}
            onStart={voice.startListening}
            onStop={voice.stopListening}
            color={character.accentColor}
          />

          {/* Text input */}
          <div
            className="flex-1 flex items-center rounded-2xl px-4 py-2.5 transition-all duration-300 focus-within:shadow-lg"
            style={{
              backgroundColor: 'rgba(255,255,255,0.04)',
              border: `1px solid ${character.accentColor}15`,
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = `${character.accentColor}40`;
              e.currentTarget.style.boxShadow = `0 0 16px ${character.accentColor}10`;
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = `${character.accentColor}15`;
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`与${character.name}对话...`}
              className="flex-1 bg-transparent outline-none text-sm placeholder:opacity-25"
              style={{
                color: '#E8E3D1',
                fontFamily: "'LXGW WenKai', serif",
                caretColor: character.accentColor,
              }}
              disabled={isTyping}
            />
            {/* Typing indicator dots when input has text */}
            {input.trim() && (
              <motion.span className="text-[9px] ml-2 tracking-wider"
                style={{ color: `${character.accentColor}50`, fontFamily: "'LXGW WenKai', serif" }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}>
                Enter 发送
              </motion.span>
            )}
          </div>

          {/* Send button */}
          <motion.button
            type="button"
            onClick={() => handleSend()}
            disabled={!input.trim() || isTyping}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-colors disabled:opacity-20 relative"
            style={{
              backgroundColor: input.trim() ? character.accentColor : 'rgba(255,255,255,0.06)',
              color: input.trim() ? '#0a0603' : '#E8E3D1',
              boxShadow: input.trim() ? `0 0 20px ${character.accentColor}30` : 'none',
            }}
            animate={input.trim() ? { scale: [1, 1.06, 1] } : { scale: 1 }}
            transition={{ duration: 0.3 }}
            whileHover={input.trim() ? { scale: 1.1, boxShadow: `0 0 25px ${character.accentColor}40` } : {}}
            whileTap={input.trim() ? { scale: 0.9 } : {}}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </motion.button>
        </div>

        {/* TTS / Listening status */}
        <AnimatePresence>
          {(tts.isSpeaking || voice.isListening) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center justify-center gap-2 mt-2 overflow-hidden"
            >
              {tts.isSpeaking && (
                <button
                  type="button"
                  onClick={tts.stop}
                  className="flex items-center gap-1.5 text-[10px] px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: `${character.accentColor}15`,
                    border: `1px solid ${character.accentColor}30`,
                    color: character.accentColor,
                    fontFamily: "'LXGW WenKai', serif",
                  }}
                >
                  <SpeakingBars color={character.accentColor} />
                  <span>{character.name}正在朗读 · 点击停止</span>
                </button>
              )}
              {voice.isListening && (
                <div
                  className="flex items-center gap-1.5 text-[10px] px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: 'rgba(200,64,64,0.15)',
                    border: '1px solid rgba(200,64,64,0.3)',
                    color: '#C84040',
                    fontFamily: "'LXGW WenKai', serif",
                  }}
                >
                  <motion.div
                    className="w-2 h-2 rounded-full bg-red-500"
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                  <span>正在聆听...</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
