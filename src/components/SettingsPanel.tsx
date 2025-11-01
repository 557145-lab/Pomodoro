import { useState, useRef } from 'react';
import { PomodoroSettings } from '../App';
import { Slider } from './ui/slider';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Upload, Plus, X } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface SettingsPanelProps {
  settings: PomodoroSettings;
  onSettingsChange: (settings: PomodoroSettings) => void;
}

export function SettingsPanel({ settings, onSettingsChange }: SettingsPanelProps) {
  const [newMotivation, setNewMotivation] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleSoundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('audio/')) {
        toast.error('Nahraj zvukový soubor.');
        return;
      }

      // uvolni předchozí dočasný URL, ať netečou zdroje
      if (settings.customSound && settings.customSound.startsWith('blob:')) {
        try { URL.revokeObjectURL(settings.customSound); } catch {}
      }

      const url = URL.createObjectURL(file);
      onSettingsChange({ ...settings, customSound: url });
      toast.success('Vlastní zvuk nahrán. 🎵');

      // volitelně hned načíst a zkusit přehrát (pokud je uživatelské gesto)
      if (audioRef.current) {
        audioRef.current.src = url;
        // nespouštěj automaticky – necháme na tlačítku Test Sound
      }
    }
  };

  const addMotivation = () => {
    if (newMotivation.trim()) {
      onSettingsChange({
        ...settings,
        motivations: [...settings.motivations, newMotivation.trim()],
      });
      setNewMotivation('');
      toast.success('Motivace přidána. ✨');
    }
  };

  const removeMotivation = (index: number) => {
    onSettingsChange({
      ...settings,
      motivations: settings.motivations.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="bg-white/10 backdrop-blur-xl border-2 border-white/40 rounded-3xl p-6 shadow-2xl space-y-5 overflow-y-auto max-h-[80vh] relative">
      {/* Glossy shine effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent pointer-events-none rounded-3xl"></div>
      
      <h2 className="text-2xl text-white relative z-10">Settings</h2>

      {/* Focus Time */}
      <div className="space-y-2 relative z-10">
        <Label className="text-white/90 text-sm">Focus Time: {settings.focusTime} min</Label>
        <Slider
          value={[settings.focusTime]}
          onValueChange={([value]) => onSettingsChange({ ...settings, focusTime: value })}
          min={1}
          max={60}
          step={1}
          className="w-full"
        />
      </div>

      {/* Short Break Time */}
      <div className="space-y-2 relative z-10">
        <Label className="text-white/90 text-sm">Short Break: {settings.shortBreakTime} min</Label>
        <Slider
          value={[settings.shortBreakTime]}
          onValueChange={([value]) => onSettingsChange({ ...settings, shortBreakTime: value })}
          min={1}
          max={30}
          step={1}
          className="w-full"
        />
      </div>

      {/* Long Break Time */}
      <div className="space-y-2 relative z-10">
        <Label className="text-white/90 text-sm">Long Break: {settings.longBreakTime} min</Label>
        <Slider
          value={[settings.longBreakTime]}
          onValueChange={([value]) => onSettingsChange({ ...settings, longBreakTime: value })}
          min={5}
          max={60}
          step={1}
          className="w-full"
        />
      </div>

      {/* Long Break Interval */}
      <div className="space-y-2 relative z-10">
        <Label className="text-white/90 text-sm">Long Break Interval: Every {settings.longBreakInterval} cycles</Label>
        <Slider
          value={[settings.longBreakInterval]}
          onValueChange={([value]) => onSettingsChange({ ...settings, longBreakInterval: value })}
          min={2}
          max={10}
          step={1}
          className="w-full"
        />
      </div>

      {/* Cycles */}
      <div className="space-y-2 relative z-10">
        <Label className="text-white/90 text-sm">Total Cycles: {settings.cycles}</Label>
        <Slider
          value={[settings.cycles]}
          onValueChange={([value]) => onSettingsChange({ ...settings, cycles: value })}
          min={1}
          max={20}
          step={1}
          className="w-full"
        />
      </div>

      {/* Sound Settings */}
      <div className="space-y-3 pt-4 border-t border-white/20 relative z-10">
        <div className="flex items-center justify-between">
          <Label className="text-white/90 text-sm">Sound Enabled</Label>
          <Switch
            checked={settings.soundEnabled}
            onCheckedChange={(checked) => onSettingsChange({ ...settings, soundEnabled: checked })}
          />
        </div>
        
        {settings.soundEnabled && (
          <div>
            <Label htmlFor="sound-upload" className="text-white/90 text-sm block mb-2">
              Custom Soundscape
            </Label>
            <label htmlFor="sound-upload">
              <div className="bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 text-white rounded-2xl px-4 py-3 transition-all duration-300 cursor-pointer flex items-center justify-center gap-2">
                <Upload className="h-4 w-4" />
                {settings.customSound ? 'Change Sound' : 'Upload Sound'}
              </div>
              <input
                id="sound-upload"
                type="file"
                accept="audio/*"
                onChange={handleSoundUpload}
                className="hidden"
              />
            </label>

            {/* Malý přehrávač pro otestování nahraného zvuku */}
            {settings.customSound && (
              <div className="mt-3 flex flex-col items-start gap-2">
                <audio
                  ref={audioRef}
                  id="custom-audio"
                  src={settings.customSound}
                  controls
                  preload="auto"
                  className="w-full rounded-xl"
                />
                <Button
                  onClick={async () => {
                    try {
                      if (!audioRef.current) return;
                      await audioRef.current.play();
                    } catch (err) {
                      console.error(err);
                      toast.error('Nelze přehrát. Klikni na stránku a zkus znovu.');
                    }
                  }}
                  className="bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 text-white rounded-xl px-4 py-2"
                >
                  ▶️ Test Sound
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Motivations */}
      <div className="space-y-3 pt-4 border-t border-white/20 relative z-10">
        <Label className="text-white/90 text-sm">Your Motivations</Label>
        
        {/* Motivation list */}
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {settings.motivations.map((motivation, index) => (
            <div
              key={index}
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-3 py-2 text-white/90 text-sm flex items-center justify-between group"
            >
              <span className="flex-1 truncate">{motivation}</span>
              <button
                onClick={() => removeMotivation(index)}
                className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 hover:text-red-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Add new motivation */}
        <div className="flex gap-2">
          <Input
            value={newMotivation}
            onChange={(e) => setNewMotivation(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addMotivation()}
            placeholder="Add motivation..."
            className="bg-white/10 backdrop-blur-md border-white/30 text-white placeholder:text-white/40 rounded-xl flex-1"
          />
          <Button
            onClick={addMotivation}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 text-white rounded-xl px-4 transition-all duration-300"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
