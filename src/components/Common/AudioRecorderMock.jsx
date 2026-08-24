import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Play, Pause, Trash2, Volume2, Sparkles, CheckCircle2 } from 'lucide-react';

export default function AudioRecorderMock({ onAudioRecorded, existingAudio = null, onRemoveAudio }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioData, setAudioData] = useState(existingAudio);
  const [waveformBars, setWaveformBars] = useState([20, 45, 80, 60, 30, 90, 75, 40, 65, 85, 50, 30, 70, 95, 40]);

  const timerRef = useRef(null);

  useEffect(() => {
    if (existingAudio) {
      setAudioData(existingAudio);
    }
  }, [existingAudio]);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordSeconds(prev => prev + 1);
        // Randomize waveform bars for animated voice feedback
        setWaveformBars(Array.from({ length: 18 }, () => Math.floor(Math.random() * 85) + 15));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const startRecording = () => {
    setIsRecording(true);
    setRecordSeconds(0);
    setAudioData(null);
  };

  const stopRecording = () => {
    setIsRecording(false);
    const durationStr = `0:${recordSeconds < 10 ? '0' + recordSeconds : recordSeconds}`;
    
    // Sample contextual transcripts
    const sampleTranscripts = [
      "Voice note recorded: Severe bottleneck near the intersection. Traffic signal is failing and cars are completely deadlocked.",
      "Voice note recorded: Two cars involved in a fender bender on the fast lane. Debris on the road, urgent towing requested.",
      "Voice note recorded: Commercial trucks blocking the emergency entrance. Need traffic patrol to clear the zone immediately."
    ];
    const pickedTranscript = sampleTranscripts[Math.floor(Math.random() * sampleTranscripts.length)];

    const newAudio = {
      type: 'audio',
      url: 'blob:simulated-audio-note',
      name: `voice_memo_${Date.now().toString().slice(-4)}.mp3`,
      duration: durationStr === '0:00' ? '0:14' : durationStr,
      transcript: pickedTranscript
    };

    setAudioData(newAudio);
    onAudioRecorded(newAudio);
  };

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying) {
      setTimeout(() => setIsPlaying(false), 4000);
    }
  };

  const handleDelete = () => {
    setAudioData(null);
    setRecordSeconds(0);
    setIsPlaying(false);
    if (onRemoveAudio) onRemoveAudio();
  };

  return (
    <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mic className="w-4 h-4 text-civic-400" />
          <span className="text-xs font-semibold text-slate-200 uppercase tracking-wider">Voice Memo / Statement</span>
        </div>
        {audioData && (
          <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3 h-3" /> Audio Attached
          </span>
        )}
      </div>

      {!audioData && !isRecording && (
        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950/60 border border-dashed border-slate-800">
          <div className="text-xs text-slate-400">
            Explain the situation by recording a quick voice note (optional).
          </div>
          <button
            type="button"
            onClick={startRecording}
            className="px-3.5 py-1.5 rounded-lg bg-civic-600 hover:bg-civic-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Record Voice Note</span>
          </button>
        </div>
      )}

      {isRecording && (
        <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-500/40 flex flex-col gap-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
              <span className="text-xs font-bold text-rose-400">Recording Voice Statement...</span>
            </div>
            <span className="text-xs font-mono font-semibold text-slate-200">
              0:{recordSeconds < 10 ? '0' + recordSeconds : recordSeconds}
            </span>
          </div>

          {/* Animated Waveform visualizer */}
          <div className="h-8 flex items-center justify-center gap-1 px-4 bg-slate-950/70 rounded-md">
            {waveformBars.map((h, i) => (
              <div 
                key={i} 
                className="w-1 bg-gradient-to-t from-rose-500 to-amber-400 rounded-full transition-all duration-150"
                style={{ height: `${Math.max(10, h * 0.35)}px` }}
              />
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={stopRecording}
              className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Done & Attach</span>
            </button>
          </div>
        </div>
      )}

      {audioData && (
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-col gap-2.5 animate-slide-up">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={togglePlayback}
                className="w-8 h-8 rounded-full bg-civic-600 hover:bg-civic-500 text-white flex items-center justify-center transition shadow"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>
              <div>
                <p className="text-xs font-semibold text-slate-200">{audioData.name}</p>
                <p className="text-[11px] text-slate-400 font-mono">{audioData.duration || '0:22'} • Simulated Audio</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDelete}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded transition"
              title="Remove voice note"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* AI Auto-transcription preview */}
          {audioData.transcript && (
            <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300 flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-amber-300">Speech-to-Text Transcription: </span>
                <span className="italic text-slate-300">{audioData.transcript}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
