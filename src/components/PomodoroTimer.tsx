import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';
import { PomodoroSettings } from '../App';
import { toast } from 'sonner@2.0.3';

interface PomodoroTimerProps {
  settings: PomodoroSettings;
}

type TimerPhase = 'focus' | 'shortBreak' | 'longBreak' | 'complete';

export function PomodoroTimer({ settings }: PomodoroTimerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(settings.focusTime * 60);
  const [currentCycle, setCurrentCycle] = useState(1);
  const [phase, setPhase] = useState<TimerPhase>('focus');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setTimeLeft(settings.focusTime * 60);
    setCurrentCycle(1);
    setPhase('focus');
    setIsRunning(false);
  }, [settings.focusTime, settings.shortBreakTime, settings.longBreakTime, settings.cycles, settings.longBreakInterval]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      // Phase completed
      playNotificationSound();
      
      if (phase === 'focus') {
        // Determine if it's time for a long break
        const isLongBreak = currentCycle % settings.longBreakInterval === 0;
        
        if (isLongBreak) {
          toast.success('Focus session complete! Time for a long break! 🏝️');
          setPhase('longBreak');
          setTimeLeft(settings.longBreakTime * 60);
        } else {
          toast.success('Focus session complete! Time for a short break! 🌴');
          setPhase('shortBreak');
          setTimeLeft(settings.shortBreakTime * 60);
        }
      } else if (phase === 'shortBreak' || phase === 'longBreak') {
        // Break complete
        if (currentCycle < settings.cycles) {
          // Start next cycle
          toast.success('Break complete! Ready for the next session? 💪');
          setCurrentCycle((prev) => prev + 1);
          setPhase('focus');
          setTimeLeft(settings.focusTime * 60);
        } else {
          // All cycles complete
          toast.success('All cycles complete! Great work! 🎉');
          setPhase('complete');
          setIsRunning(false);
        }
      }
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, phase, currentCycle, settings]);

  const playNotificationSound = () => {
    if (settings.soundEnabled) {
      if (settings.customSound && audioRef.current) {
        audioRef.current.play().catch(console.error);
      } else {
        // Simple beep using Web Audio API
        const audioContext = new AudioContext();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
      }
    }
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(settings.focusTime * 60);
    setCurrentCycle(1);
    setPhase('focus');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = phase === 'focus' 
    ? ((settings.focusTime * 60 - timeLeft) / (settings.focusTime * 60)) * 100
    : phase === 'shortBreak'
    ? ((settings.shortBreakTime * 60 - timeLeft) / (settings.shortBreakTime * 60)) * 100
    : phase === 'longBreak'
    ? ((settings.longBreakTime * 60 - timeLeft) / (settings.longBreakTime * 60)) * 100
    : 0;

  return (
    <div className="relative">
      {/* Glass card with glossy effect */}
      <div className="bg-white/10 backdrop-blur-xl border-2 border-white/40 rounded-3xl p-12 shadow-2xl relative overflow-hidden">
        {/* Glossy shine effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent pointer-events-none rounded-3xl"></div>
        {/* Progress ring */}
        <div className="relative w-full aspect-square max-w-md mx-auto mb-8 z-10">
          {/* Glow effect behind ring */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-300/30 to-teal-400/30 rounded-full blur-2xl animate-pulse"></div>
          
          <svg className="w-full h-full -rotate-90 relative z-10" viewBox="0 0 200 200">
            {/* Background circle */}
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="rgba(255, 255, 255, 0.15)"
              strokeWidth="12"
            />
            {/* Progress circle */}
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 90}`}
              strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress / 100)}`}
              className="transition-all duration-1000 ease-linear"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#5eead4" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.95" />
              </linearGradient>
            </defs>
          </svg>
          
          {/* Timer display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
            <div className="text-8xl text-white drop-shadow-2xl mb-4 filter brightness-110">
              {formatTime(timeLeft)}
            </div>
            <div className="text-xl text-white/90 uppercase tracking-widest drop-shadow-lg">
              {phase === 'focus' ? '🌺 Focus' : phase === 'shortBreak' ? '🌴 Short Break' : phase === 'longBreak' ? '🏝️ Long Break' : '✨ Complete'}
            </div>
            <div className="text-sm text-white/70 mt-2 drop-shadow">
              Cycle {currentCycle} of {settings.cycles}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-4 justify-center relative z-10">
          <Button
            onClick={toggleTimer}
            disabled={phase === 'complete'}
            className="bg-white/25 hover:bg-white/35 backdrop-blur-md border-2 border-white/50 text-white rounded-full h-16 px-8 transition-all duration-300 shadow-lg hover:shadow-2xl hover:shadow-cyan-300/50 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            {isRunning ? (
              <>
                <Pause className="mr-2 h-5 w-5 relative z-10" />
                <span className="relative z-10">Pause</span>
              </>
            ) : (
              <>
                <Play className="mr-2 h-5 w-5 relative z-10" />
                <span className="relative z-10">Start</span>
              </>
            )}
          </Button>
          <Button
            onClick={resetTimer}
            className="bg-white/25 hover:bg-white/35 backdrop-blur-md border-2 border-white/50 text-white rounded-full h-16 w-16 p-0 transition-all duration-300 shadow-lg hover:shadow-2xl hover:shadow-cyan-300/50 hover:scale-105 relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <RotateCcw className="h-5 w-5 relative z-10" />
          </Button>
        </div>
      </div>

      {/* Audio element for custom sound */}
      {settings.customSound && (
        <audio ref={audioRef} src={settings.customSound} preload="auto" />
      )}
    </div>
  );
}
