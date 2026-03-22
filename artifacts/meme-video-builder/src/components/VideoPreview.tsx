import { useEffect, useRef, useState } from "react";
import { Play, Square, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/lib/store";
import { useListVoiceProfiles } from "@workspace/api-client-react";

export function VideoPreview() {
  const { segments, name, voiceProfileId } = useEditorStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRefs = useRef<Record<string, HTMLImageElement | HTMLVideoElement>>({});
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSegmentIdx, setCurrentSegmentIdx] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const { data: voiceProfiles = [] } = useListVoiceProfiles();
  const activeProfile = voiceProfiles.find(vp => vp.id === voiceProfileId);

  // Pre-load media elements
  useEffect(() => {
    segments.forEach(seg => {
      if (seg.mediaUrl && !mediaRefs.current[seg.id]) {
        if (seg.mediaType === 'video') {
          const v = document.createElement('video');
          v.src = seg.mediaUrl;
          v.loop = true;
          v.muted = true; // muted for drawing
          v.load();
          mediaRefs.current[seg.id] = v;
        } else {
          const img = new Image();
          img.src = seg.mediaUrl;
          mediaRefs.current[seg.id] = img;
        }
      }
    });
  }, [segments]);

  // Main render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      const seg = segments[currentSegmentIdx];
      if (!seg) return;

      // Clear canvas
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw background
      const media = mediaRefs.current[seg.id];
      if (media) {
        // Simple cover fill
        const cw = canvas.width;
        const ch = canvas.height;
        const cr = cw / ch;
        
        let mw = 0, mh = 0;
        if (media instanceof HTMLImageElement) { mw = media.naturalWidth; mh = media.naturalHeight; }
        else if (media instanceof HTMLVideoElement) { mw = media.videoWidth; mh = media.videoHeight; }

        if (mw && mh) {
          const mr = mw / mh;
          let dw = cw, dh = ch, dx = 0, dy = 0;
          
          if (mr > cr) {
            // Media is wider
            dw = mh * cr;
            dx = (mw - dw) / 2;
          } else {
            // Media is taller
            dh = mw / cr;
            dy = (mh - dh) / 2;
          }
          
          if (media instanceof HTMLVideoElement && isPlaying && media.paused) {
             media.play().catch(e => console.log("Video play interrupted", e));
          }
          ctx.drawImage(media, dx, dy, dw, dh, 0, 0, canvas.width, canvas.height);
        }
      } else {
         // Placeholder pattern if no media
         ctx.fillStyle = '#18181b';
         ctx.fillRect(0, 0, canvas.width, canvas.height);
         ctx.fillStyle = '#27272a';
         ctx.font = '24px sans-serif';
         ctx.textAlign = 'center';
         ctx.fillText('NO MEDIA', canvas.width/2, canvas.height/2);
      }

      // === MEME TEXT RENDERING ===
      const drawMemeText = (text: string, x: number, y: number, fontSize: number) => {
        ctx.font = `bold ${fontSize}px Impact, Arial Black, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = Math.max(8, fontSize * 0.18);
        ctx.lineJoin = 'round';
        ctx.strokeText(text.toUpperCase(), x, y);
        ctx.fillStyle = '#fff';
        ctx.fillText(text.toUpperCase(), x, y);
      };

      const cx = canvas.width / 2;
      const fontSize = 64;

      // Top text (innieLine) - top of frame
      if (seg.innieLine) {
        drawMemeText(seg.innieLine, cx, fontSize, fontSize);
      }

      // Bottom text (caption) - bottom of frame
      if (seg.caption) {
        drawMemeText(seg.caption, cx, canvas.height - fontSize, fontSize);
      }

      // Character label (small, bottom-left corner, subtle)
      if (seg.character) {
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(0, canvas.height - 36, canvas.width, 36);
        ctx.font = 'bold 20px DM Sans, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillText(seg.character, 16, canvas.height - 18);
        if (seg.model) {
          ctx.textAlign = 'right';
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.fillText(seg.model, canvas.width - 16, canvas.height - 18);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [segments, currentSegmentIdx, isPlaying]);

  // Handle Playback Logic
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    if (isPlaying) {
      const seg = segments[currentSegmentIdx];
      
      // Speak audio if supported
      if (window.speechSynthesis && seg.voiceChoice !== 'none' && seg.voiceoverText) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(seg.voiceoverText);
        
        // Apply voice profile settings if chosen and exists
        if (seg.voiceChoice === 'myVoice' && activeProfile?.voiceSettings) {
          try {
            const settings = JSON.parse(activeProfile.voiceSettings);
            utterance.pitch = settings.pitch;
            utterance.rate = settings.rate;
          } catch(e) {}
        }
        
        window.speechSynthesis.speak(utterance);
      }

      // Progress to next segment
      timeoutId = setTimeout(() => {
        if (currentSegmentIdx < segments.length - 1) {
          setCurrentSegmentIdx(i => i + 1);
        } else {
          setIsPlaying(false);
          setCurrentSegmentIdx(0);
        }
      }, seg.duration * 1000);
    } else {
      window.speechSynthesis?.cancel();
      // Pause any playing videos
      Object.values(mediaRefs.current).forEach(media => {
        if (media instanceof HTMLVideoElement) media.pause();
      });
    }

    return () => {
      clearTimeout(timeoutId);
    };
  }, [isPlaying, currentSegmentIdx, segments, activeProfile]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  // Mock Generation Logic (Visual Recording)
  const generateVideo = async () => {
    if (!canvasRef.current) return;
    setIsGenerating(true);
    setIsPlaying(false);
    setCurrentSegmentIdx(0);
    setDownloadUrl(null);
    window.speechSynthesis?.cancel();

    // Start recording from canvas
    const stream = canvasRef.current.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks: Blob[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setIsGenerating(false);
      setIsPlaying(false);
      setCurrentSegmentIdx(0);
    };

    // Play through segments for recording
    recorder.start();
    setIsPlaying(true);
    
    // Calculate total duration to stop recording
    const totalDuration = segments.reduce((acc, seg) => acc + seg.duration, 0);
    
    setTimeout(() => {
      if (recorder.state === 'recording') {
        recorder.stop();
      }
    }, totalDuration * 1000 + 500); // 500ms buffer
  };

  return (
    <div className="w-full lg:w-[400px] shrink-0 bg-black/60 backdrop-blur-xl border-l border-white/10 flex flex-col h-screen relative z-10">
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/40">
        <h2 className="font-display font-bold text-lg">Preview</h2>
        <Button 
          variant={isGenerating ? "secondary" : "default"}
          size="sm" 
          onClick={generateVideo} 
          disabled={isGenerating || segments.length === 0}
          className="bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 shadow-[0_0_20px_hsl(var(--primary)/0.4)] transition-all font-black tracking-wide text-sm h-12 px-6 rounded-xl text-white"
        >
          {isGenerating ? <><Loader2 className="w-5 h-5 mr-2 animate-spin"/> Generating...</> : "Generate MP4"}
        </Button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[url('/images/placeholder-meme-1.png')] bg-cover bg-center relative">
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-0" />
        
        {/* The 9:16 Canvas Container */}
        <div className="relative w-full max-w-[320px] aspect-[9/16] rounded-[3rem] overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border-[12px] border-black ring-1 ring-white/10 z-10 bg-black group">
          <canvas 
            ref={canvasRef} 
            width={720} 
            height={1280} 
            className="w-full h-full object-contain bg-black"
          />
          
          {/* Internal Play Overlay */}
          {!isPlaying && !isGenerating && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/50 transition-colors">
              <Button size="icon" className="w-16 h-16 rounded-full bg-primary/90 text-white shadow-[0_0_30px_hsl(var(--primary)/0.5)] hover:scale-105 transition-transform" onClick={togglePlay}>
                <Play className="w-8 h-8 ml-1" />
              </Button>
            </div>
          )}
        </div>

        {/* Timeline dots */}
        <div className="w-full max-w-[320px] mt-6 z-10 flex flex-col items-center">
          <div className="text-xs font-bold text-white/80 mb-3 uppercase tracking-widest bg-black/60 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-md">
            {segments[currentSegmentIdx] ? `Meme ${currentSegmentIdx + 1} of ${segments.length}` : "No Memes Yet"}
          </div>
          <div className="w-full flex gap-1">
          {segments.map((seg, i) => (
            <div 
              key={seg.id} 
              className={`h-2 rounded-full transition-all duration-300 ${
                i === currentSegmentIdx ? 'bg-primary flex-[2] shadow-[0_0_10px_hsl(var(--primary)/0.8)]' : 
                i < currentSegmentIdx ? 'bg-primary/50 flex-1' : 'bg-white/20 flex-1'
              }`} 
              style={{ flexGrow: seg.duration }}
            />
          ))}
          </div>
        </div>

        {/* Controls */}
        <div className="mt-6 flex gap-4 w-full max-w-[320px] justify-center z-10">
          <Button variant="outline" size="icon" className="rounded-full w-12 h-12 bg-black/50 border-white/10 hover:bg-white/10" onClick={togglePlay} disabled={isGenerating}>
            {isPlaying ? <Square className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
          </Button>
          
          {downloadUrl && !isGenerating && (
            <Button className="rounded-full h-12 px-6 bg-green-600 hover:bg-green-500 font-bold shadow-lg shadow-green-500/20 animate-in fade-in zoom-in" asChild>
              <a href={downloadUrl} download={`${name.replace(/\s+/g, '-')}.webm`}>
                <Download className="w-4 h-4 mr-2" /> Download
              </a>
            </Button>
          )}
        </div>
        
        {isGenerating && (
           <p className="mt-4 text-xs text-primary font-bold animate-pulse z-10 tracking-widest uppercase">Recording Canvas Stream...</p>
        )}
      </div>
    </div>
  );
}
