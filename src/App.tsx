import { useState, useEffect, useCallback } from 'react';
import { PomodoroTimer } from './components/PomodoroTimer';
import { SettingsPanel } from './components/SettingsPanel';
import { MotivationDisplay } from './components/MotivationDisplay';
import { Settings, X } from 'lucide-react';
import { Button } from './components/ui/button';
import { Toaster } from './components/ui/sonner';

export interface PomodoroSettings {
  focusTime: number;
  shortBreakTime: number;
  longBreakTime: number;
  longBreakInterval: number;
  cycles: number;
  soundEnabled: boolean;
  customSound: string | null;
  motivations: string[];
}

export default function App() {
  const [settings, setSettings] = useState<PomodoroSettings>({
    focusTime: 25,
    shortBreakTime: 5,
    longBreakTime: 15,
    longBreakInterval: 4,
    cycles: 8,
    soundEnabled: true,
    customSound: null,
    motivations: [
      "You're doing amazing! Keep going! 🌴",
      "Focus mode activated! You got this! ✨",
      "One step closer to your goals! 🌺",
      "Stay in the zone! You're unstoppable! 💜",
    ],
  });

  const [showSettings, setShowSettings] = useState(false);

  return (
    <>
      <div className="min-h-screen w-full overflow-hidden relative flex items-center justify-center p-8">
        {/* Background images - Frutiger Aero style */}
        <div className="absolute inset-0">
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1574919881571-78988df23363?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWxtJTIwdHJlZXMlMjBza3l8ZW58MXx8fHwxNzYxOTM1NzgxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-300 via-blue-400 to-teal-500 mix-blend-multiply opacity-90"></div>
        </div>
        
        {/* Decorative gradient orbs - more aqua/tropical */}
        <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-br from-lime-300 via-green-300 to-transparent rounded-full blur-3xl opacity-50 animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-br from-cyan-300 via-blue-300 to-transparent rounded-full blur-3xl opacity-50 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-teal-200 to-transparent rounded-full blur-3xl opacity-40 animate-pulse delay-500"></div>
        
        {/* Water droplets effect */}
        <div 
          className="absolute inset-0 opacity-10 mix-blend-overlay"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1617526507398-ac5a73629286?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3YXRlciUyMGRyb3BsZXRzJTIwYmx1ZXxlbnwxfHx8fDE3NjE5OTQ2NTV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral)', backgroundSize: '400px' }}
        />

        {/* Main content */}
        <div className="relative z-10 w-full max-w-5xl">
          {/* Header with settings button */}
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-6xl bg-gradient-to-r from-white via-cyan-100 to-teal-100 bg-clip-text text-transparent drop-shadow-lg">
              Pomodoro
            </h1>
            <Button
              onClick={() => setShowSettings(!showSettings)}
              className="bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 text-white rounded-full h-14 w-14 p-0 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              {showSettings ? <X className="h-6 w-6" /> : <Settings className="h-6 w-6" />}
            </Button>
          </div>

          {/* Main timer and settings grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Timer section */}
            <div className="lg:col-span-2 space-y-6">
              <PomodoroTimer settings={settings} />
              <MotivationDisplay motivations={settings.motivations} />
            </div>

            {/* Settings panel */}
            {showSettings && (
              <div className="lg:col-span-1">
                <SettingsPanel settings={settings} onSettingsChange={setSettings} />
              </div>
            )}
          </div>
        </div>
      </div>
      <Toaster />
      <style>{`
        @keyframes gradient-xy {
          0%, 100% {
            background-position: 0% 0%;
          }
          25% {
            background-position: 100% 0%;
          }
          50% {
            background-position: 100% 100%;
          }
          75% {
            background-position: 0% 100%;
          }
        }
        .animate-gradient-xy {
          background-size: 400% 400%;
          animation: gradient-xy 15s ease infinite;
        }
      `}</style>
    </>
  );
}
