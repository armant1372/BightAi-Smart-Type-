import React, { useState, useEffect, useRef, useCallback } from 'react';
import { transcribeAudio } from './services/geminiService';
import Visualizer from './components/Visualizer';

// --- Icons ---
const LogoIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 2l9 4.9V17L12 22l-9-4.9V6.9L12 2z" />
    <path d="M12 22V12" />
    <path d="M12 12L3 6.9" />
    <path d="M12 12l9-5.1" />
    <circle cx="12" cy="7" r="1" fill="currentColor" stroke="none" />
    <circle cx="7" cy="16" r="1" fill="currentColor" stroke="none" />
    <circle cx="17" cy="16" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const MicIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
);
const KeyboardIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="12" x="2" y="6" rx="2" ry="2"/><path d="M6 10h.01"/><path d="M10 10h.01"/><path d="M14 10h.01"/><path d="M18 10h.01"/><path d="M6 14h.01"/><path d="M18 14h.01"/><path d="M10 14h4"/></svg>
);
const CopyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
);
const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
);
const SettingsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
);
const SoundIcon = ({ muted }: { muted?: boolean }) => (
  muted ? 
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" x2="17" y1="9" y2="15"/><line x1="17" x2="23" y1="9" y2="15"/></svg> :
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
);
const ClipboardCheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="m9 14 2 2 4-4"/></svg>
);
const AutoMicIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/><path d="M2 12h.01"/><path d="M22 12h.01"/><path d="M4.93 19.07h.01"/><path d="M19.07 4.93h.01"/></svg>
);

// --- Audio Feedback Helper ---
const playTone = (freq: number, type: 'sine' | 'square' | 'triangle' | 'sawtooth', duration: number, vol: number = 0.1) => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.error("Audio playback failed", e);
  }
};

const App: React.FC = () => {
  const [text, setText] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  
  // Settings
  const [triggerKey, setTriggerKey] = useState<string>('CapsLock');
  const [isSettingKey, setIsSettingKey] = useState<boolean>(false);
  const [autoCopy, setAutoCopy] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [handsFreeMode, setHandsFreeMode] = useState<boolean>(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const processingRef = useRef<boolean>(false); 
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  
  // VAD Refs
  const vadAudioContextRef = useRef<AudioContext | null>(null);
  const vadScriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSpeechDetectedRef = useRef<boolean>(false);

  // Initialize logic
  useEffect(() => {
    const init = async () => {
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setStream(audioStream);

        if ('wakeLock' in navigator) {
          try {
            wakeLockRef.current = await navigator.wakeLock.request('screen');
            console.log('Wake Lock active');
          } catch (err) {
            console.warn(`Wake Lock error: ${err}`);
          }
        }
      } catch (err) {
        console.error("Init error:", err);
        setError("دسترسی به میکروفون مسدود است.");
      }
    };
    init();

    const handleVisibilityChange = async () => {
      if (wakeLockRef.current !== null && document.visibilityState === 'visible') {
        try {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
        } catch (err) { console.warn('Re-acquiring wake lock failed'); }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (wakeLockRef.current) wakeLockRef.current.release();
    };
  }, []);

  const startRecording = useCallback(() => {
    if (!stream || processingRef.current) return;
    // If already recording, do nothing
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') return;
    
    try {
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.start();
      setIsListening(true);
      setError(null);
      
      if (soundEnabled) playTone(600, 'sine', 0.15, 0.1); // Start beep
    } catch (err) {
      console.error("Failed to start:", err);
      setError("خطا در ضبط صدا.");
    }
  }, [stream, soundEnabled]);

  const stopRecording = useCallback(async () => {
    if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') return;

    mediaRecorderRef.current.stop();
    setIsListening(false);
    setIsProcessing(true);
    processingRef.current = true;

    if (soundEnabled) playTone(400, 'sine', 0.15, 0.1); // Stop beep

    // Wait for last chunk
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Safely handle case where recorder might not have produced data
    if (audioChunksRef.current.length === 0) {
        setIsProcessing(false);
        processingRef.current = false;
        return;
    }

    const mimeType = mediaRecorderRef.current.mimeType;
    const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });

    if (audioBlob.size < 1000) { 
       setIsProcessing(false);
       processingRef.current = false;
       return; 
    }

    try {
      const transcription = await transcribeAudio(audioBlob);
      if (transcription) {
        const newText = transcription;
        setText(prev => {
            const space = prev.length > 0 && !prev.endsWith('\n') ? ' ' : '';
            return prev + space + newText;
        });

        // Auto Copy Logic
        if (autoCopy) {
            try {
                // Clipboard API might fail if document is not focused (e.g. user in Photoshop)
                await navigator.clipboard.writeText(newText);
                if (soundEnabled) playTone(1200, 'sine', 0.1, 0.05); // Success high beep
            } catch (copyErr) {
                console.warn("Auto-copy failed (likely browser focus issue):", copyErr);
                // If we can't copy, we at least notify with a different sound (Warning tone)
                if (soundEnabled) playTone(150, 'sawtooth', 0.3, 0.05); 
            }
        } else if (soundEnabled) {
             playTone(800, 'sine', 0.2, 0.05); // Normal success beep
        }
      }
    } catch (err: any) {
      // Silent error for user UX in hands-free mode, just log it usually
      setError("خطا در پردازش.");
      if (soundEnabled) playTone(150, 'sawtooth', 0.4, 0.1); // Error buzz
    } finally {
      setIsProcessing(false);
      processingRef.current = false;
      isSpeechDetectedRef.current = false; // Reset VAD flag
    }
  }, [soundEnabled, autoCopy]);

  // --- Voice Activity Detection (VAD) Loop with ScriptProcessor ---
  // Using ScriptProcessorNode because it runs on the Audio Thread and is less likely 
  // to be throttled by the browser when the tab is in background (unlike setInterval/requestAnimationFrame)
  useEffect(() => {
    if (!handsFreeMode || !stream) {
        // Cleanup VAD if disabled
        if (vadAudioContextRef.current) {
            vadAudioContextRef.current.close();
            vadAudioContextRef.current = null;
        }
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        return;
    }

    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContext();
    vadAudioContextRef.current = ctx;
    
    const source = ctx.createMediaStreamSource(stream);
    
    // Use ScriptProcessor for detection logic
    // Buffer size 4096 ~ 92ms latency at 44.1kHz
    const scriptProcessor = ctx.createScriptProcessor(4096, 1, 1);
    vadScriptProcessorRef.current = scriptProcessor;

    scriptProcessor.onaudioprocess = (event) => {
        if (processingRef.current) return;

        const input = event.inputBuffer.getChannelData(0);
        let sum = 0;
        for (let i = 0; i < input.length; i++) {
            sum += input[i] * input[i];
        }
        const rms = Math.sqrt(sum / input.length);
        // Arbitrary scale for easier thresholding
        const volume = rms * 100; 

        const SPEECH_THRESHOLD = 3; // Sensitivity
        const SILENCE_DURATION = 1500; // 1.5 seconds silence to stop

        if (volume > SPEECH_THRESHOLD) {
            // Speech detected
            if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current);
                silenceTimerRef.current = null;
            }

            if (!isSpeechDetectedRef.current) {
                isSpeechDetectedRef.current = true;
                if (mediaRecorderRef.current?.state !== 'recording') {
                    startRecording();
                }
            }
        } else {
            // Silence
            if (isSpeechDetectedRef.current && !silenceTimerRef.current) {
                 silenceTimerRef.current = setTimeout(() => {
                    stopRecording();
                    isSpeechDetectedRef.current = false;
                    silenceTimerRef.current = null;
                }, SILENCE_DURATION);
            }
        }
    };

    source.connect(scriptProcessor);
    // Crucial: Connect script processor to destination, otherwise Chrome might stop processing it
    // because it thinks it's unconnected. We use a gain of 0 to mute it.
    const zeroGain = ctx.createGain();
    zeroGain.gain.value = 0;
    scriptProcessor.connect(zeroGain);
    zeroGain.connect(ctx.destination);

    return () => {
        scriptProcessor.disconnect();
        source.disconnect();
        zeroGain.disconnect();
        if (vadAudioContextRef.current) {
            vadAudioContextRef.current.close();
            vadAudioContextRef.current = null;
        }
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };
  }, [handsFreeMode, stream, startRecording, stopRecording]);


  // Keyboard Listeners (Push to Talk)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSettingKey) {
        e.preventDefault();
        setTriggerKey(e.code);
        setIsSettingKey(false);
        return;
      }

      if (e.code === triggerKey && !e.repeat && !processingRef.current && !isListening && !handsFreeMode) {
        if (['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'Space', 'AltLeft', 'AltRight', 'Tab'].includes(e.code)) {
           e.preventDefault();
        }
        startRecording();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (isSettingKey) return;
      if (e.code === triggerKey && isListening && !handsFreeMode) {
        stopRecording();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [startRecording, stopRecording, triggerKey, isListening, isSettingKey, processingRef.current, handsFreeMode]);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    if (soundEnabled) playTone(1000, 'sine', 0.1);
  };

  const handleClear = () => setText('');
  const formatKeyName = (code: string) => code.replace('Key', '').replace('Digit', '');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-900 text-gray-100 font-sans">
      
      {/* Key Setting Modal */}
      {isSettingKey && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center animate-fadeIn">
          <div className="bg-slate-800 p-8 rounded-2xl border border-slate-600 text-center shadow-2xl max-w-sm mx-4">
            <KeyboardIcon />
            <h3 className="text-xl font-bold mt-4 mb-2 text-white">فشردن کلید جدید...</h3>
            <p className="text-gray-400 mb-6">برای استفاده به عنوان دکمه ضبط</p>
            <button onClick={() => setIsSettingKey(false)} className="text-sm text-gray-500 hover:text-white underline">انصراف</button>
          </div>
        </div>
      )}

      <header className="mb-6 text-center w-full max-w-3xl flex flex-col gap-6">
        {/* Branding */}
        <div className="flex flex-col items-center justify-center animate-fadeIn">
             <div className="flex items-center gap-3 mb-2">
                <LogoIcon className="w-10 h-10 text-emerald-400" />
                <h1 className="text-3xl sm:text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">
                  BightAi Smart Type
                </h1>
             </div>
             <p className="text-xs font-medium text-gray-500 tracking-wide">دستیار هوشمند تایپ صوتی فارسی</p>
        </div>
       
        {/* Controls */}
        <div className="flex items-center gap-3 bg-slate-800/50 p-2 rounded-xl border border-slate-700 flex-wrap justify-center shadow-lg backdrop-blur-md mx-auto">
             {/* Hands Free Toggle */}
             <button 
                onClick={() => setHandsFreeMode(!handsFreeMode)}
                className={`flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-lg transition-all border ${handsFreeMode ? 'bg-rose-900/30 border-rose-600 text-rose-400 shadow-[0_0_10px_rgba(225,29,72,0.2)]' : 'bg-slate-700/30 border-transparent text-gray-400 hover:bg-slate-700/50'}`}
                title="تشخیص خودکار صدا (Hands-Free)"
            >
                <AutoMicIcon />
                <span className="hidden sm:inline">تشخیص خودکار</span>
                {handsFreeMode && <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>}
            </button>

             {/* Trigger Key */}
             <button 
                onClick={() => !handsFreeMode && setIsSettingKey(true)}
                disabled={handsFreeMode}
                className={`flex items-center gap-2 text-xs font-bold bg-emerald-900/20 border border-emerald-800/50 px-3 py-2 rounded-lg transition-colors ${handsFreeMode ? 'opacity-40 cursor-not-allowed text-gray-500' : 'text-emerald-400 hover:bg-emerald-900/40'}`}
                title={handsFreeMode ? "در حالت خودکار کلید غیرفعال است" : "تغییر کلید ضبط"}
            >
                <span className="uppercase">{formatKeyName(triggerKey)}</span>
                <SettingsIcon />
            </button>

            <div className="w-px h-6 bg-slate-700 mx-1"></div>

            {/* Auto Copy Toggle */}
            <button 
                onClick={() => setAutoCopy(!autoCopy)}
                className={`flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-lg transition-colors border ${autoCopy ? 'bg-blue-900/30 border-blue-700 text-blue-300' : 'bg-slate-700/30 border-transparent text-gray-500 hover:bg-slate-700/50'}`}
                title={autoCopy ? "کپی خودکار فعال است" : "کپی خودکار غیرفعال است"}
            >
                <ClipboardCheckIcon />
                <span className="hidden sm:inline">کپی خودکار</span>
            </button>

            {/* Sound Toggle */}
            <button 
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-2 rounded-lg hover:bg-slate-700 transition-colors ${soundEnabled ? 'text-emerald-400' : 'text-gray-600'}`}
                title="صدای راهنما"
            >
                <SoundIcon muted={!soundEnabled} />
            </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="w-full max-w-3xl bg-slate-800/60 backdrop-blur-xl border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col relative">
        
        {/* Status & Visualizer */}
        <div className={`relative p-6 border-b border-slate-700 transition-colors duration-300 ${isListening ? 'bg-rose-900/20' : handsFreeMode ? 'bg-blue-900/10' : 'bg-slate-800/40'}`}>
          <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${isListening ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.6)] animate-pulse' : isProcessing ? 'bg-yellow-500 animate-bounce' : handsFreeMode ? 'bg-blue-500 animate-pulse' : 'bg-slate-600'}`}></div>
                <span className={`text-xs font-bold tracking-wider uppercase ${isListening ? 'text-rose-400' : isProcessing ? 'text-yellow-400' : handsFreeMode ? 'text-blue-400' : 'text-slate-500'}`}>
                  {isListening ? 'در حال ضبط...' : isProcessing ? 'در حال نوشتن...' : handsFreeMode ? 'گوش به زنگ (صحبت کنید)' : 'آماده (دستی)'}
                </span>
             </div>
             {error && <span className="text-xs text-rose-500 font-bold animate-pulse">{error}</span>}
          </div>

          <div className="relative h-24 flex items-center justify-center">
            <div className={`w-full h-full transition-opacity duration-300 ${isListening ? 'opacity-100' : 'opacity-40 grayscale'}`}>
                 <Visualizer stream={stream} isListening={isListening || handsFreeMode} />
            </div>
            
            {!isListening && !isProcessing && !handsFreeMode && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 pointer-events-none">
                 <p className="text-sm font-medium opacity-60">کلید <span className="text-emerald-500 font-bold mx-1">{formatKeyName(triggerKey)}</span> را نگه دارید</p>
              </div>
            )}
             {!isListening && !isProcessing && handsFreeMode && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 pointer-events-none">
                 <p className="text-sm font-medium text-blue-400 opacity-80 animate-pulse">شروع به صحبت کنید...</p>
              </div>
            )}
          </div>
        </div>

        {/* Text Area */}
        <textarea
            ref={textAreaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={handsFreeMode ? "در حال انتظار برای صحبت شما..." : "متن اینجا تایپ می‌شود..."}
            className="w-full h-64 p-6 bg-slate-900/50 border-none outline-none resize-none text-xl leading-9 text-right dir-rtl placeholder-slate-700 text-slate-200 focus:bg-slate-900/70 transition-colors"
            spellCheck="false"
        />

        {/* Footer Actions */}
        <div className="p-3 bg-slate-800/80 border-t border-slate-700 flex justify-between items-center">
            <div className="flex gap-2">
               <button onClick={handleCopy} className="flex items-center gap-2 px-3 py-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-white transition-colors text-xs">
                 <CopyIcon /> کپی دستی
               </button>
               <button onClick={handleClear} className="flex items-center gap-2 px-3 py-1.5 rounded hover:bg-rose-900/30 text-slate-500 hover:text-rose-400 transition-colors text-xs">
                 <TrashIcon /> پاک کردن
               </button>
            </div>
            
            {/* Mobile Button */}
            <button
               className={`sm:hidden px-6 py-2 rounded-full font-bold text-sm shadow