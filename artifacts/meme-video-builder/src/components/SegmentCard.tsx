import { useState, useRef } from "react";
import { Trash2, Video, Volume2, ArrowUp, ArrowDown, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Segment, SegmentMediaType, SegmentVoiceChoice } from "@workspace/api-client-react";
import { useEditorStore } from "@/lib/store";

export function SegmentCard({ segment, index, total }: { segment: Segment, index: number, total: number }) {
  const { updateSegment, removeSegment, moveSegment } = useEditorStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video/');
    const type: SegmentMediaType = isVideo ? 'video' : 'image';
    updateSegment(segment.id, { mediaUrl: url, mediaType: type });

    if (isVideo) {
      // Auto-detect video duration and set it on the segment
      const tempVideo = document.createElement('video');
      tempVideo.preload = 'metadata';
      tempVideo.src = url;
      tempVideo.onloadedmetadata = () => {
        const detectedDuration = Math.min(Math.round(tempVideo.duration * 10) / 10, 30);
        updateSegment(segment.id, { duration: detectedDuration });
      };
    }
  };

  return (
    <div className="group relative bg-card/80 backdrop-blur border border-white/5 border-l-4 border-l-primary hover:shadow-[0_0_30px_-5px_hsl(var(--primary)/0.2)] rounded-2xl p-5 shadow-xl transition-all hover:border-white/10">
      
      {/* Top Bar: Reorder & Delete */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center bg-primary text-primary-foreground font-display font-black text-xl w-12 h-12 rounded-xl shadow-[0_0_15px_hsl(var(--primary)/0.4)]">
            {(index + 1).toString().padStart(2, '0')}
          </div>
          <div className="flex flex-col bg-black/40 rounded-md overflow-hidden ml-2">
            <button 
              disabled={index === 0} 
              onClick={() => moveSegment(segment.id, 'up')}
              className="p-1 hover:bg-white/10 disabled:opacity-30 transition-colors"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button 
              disabled={index === total - 1} 
              onClick={() => moveSegment(segment.id, 'down')}
              className="p-1 hover:bg-white/10 disabled:opacity-30 transition-colors border-t border-white/5"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
          <span className="font-display font-bold text-lg text-primary/80">Meme {index + 1}</span>
        </div>
        
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => removeSegment(segment.id)}>
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Col: Media */}
        <div className="col-span-12 md:col-span-4 space-y-3 pr-6 border-r border-white/5">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Film className="w-3 h-3" /> Video Clip
          </Label>
          <div 
            className="aspect-[9/16] rounded-xl border-2 border-dashed border-white/10 hover:border-primary/50 transition-colors flex flex-col items-center justify-center relative overflow-hidden bg-black/40 cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            {segment.mediaUrl ? (
              segment.mediaType === 'video' ? (
                <>
                  <video src={segment.mediaUrl} className="w-full h-full object-cover" muted loop autoPlay playsInline />
                  {/* Video badge */}
                  <div className="absolute top-2 left-2 bg-primary/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-lg">
                    <Video className="w-2.5 h-2.5" /> VIDEO
                  </div>
                </>
              ) : (
                <img src={segment.mediaUrl} className="w-full h-full object-cover" alt="Meme background" />
              )
            ) : (
              <div className="text-center p-4 space-y-3">
                <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto">
                  <Video className="w-7 h-7 text-primary/60" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white/60">Drop video clip here</p>
                  <p className="text-xs text-muted-foreground mt-1">MP4, WebM · or click to browse</p>
                </div>
              </div>
            )}
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/mp4,video/webm,video/mov,video/quicktime" onChange={handleFileChange} />
            
            {/* Overlay edit button */}
            {segment.mediaUrl && (
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Button variant="secondary" size="sm" className="pointer-events-none">Change Clip</Button>
              </div>
            )}
          </div>
          
          <div className="pt-2">
            <div className="flex justify-between mb-2">
              <Label className="text-xs">Duration (s)</Label>
              <span className="text-xs text-muted-foreground">{segment.duration}s</span>
            </div>
            <Slider 
              value={[segment.duration]} 
              min={1} max={30} step={0.5} 
              onValueChange={([v]) => updateSegment(segment.id, { duration: v })} 
              className="py-2"
            />
          </div>
        </div>

        {/* Right Col: Content */}
        <div className="col-span-12 md:col-span-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Character / Person</Label>
              <Input 
                value={segment.character} 
                onChange={e => updateSegment(segment.id, { character: e.target.value })}
                className="bg-black/20 border-white/10 focus-visible:ring-primary font-bold text-lg h-10"
                placeholder="e.g. Chad, Karen, Boss..."
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Meme / Source</Label>
              <Input 
                value={segment.model} 
                onChange={e => updateSegment(segment.id, { model: e.target.value })}
                className="bg-black/20 border-white/10 focus-visible:ring-primary text-xs text-muted-foreground h-10"
                placeholder="e.g. Drake, Distracted BF..."
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Volume2 className="w-3 h-3"/> Voiceover Text
            </Label>
            <Textarea 
              value={segment.voiceoverText} 
              onChange={e => updateSegment(segment.id, { voiceoverText: e.target.value })}
              className="h-24 resize-none bg-black/20 border-white/10 focus-visible:ring-primary font-medium"
              placeholder="What should the voice say?"
            />
            <div className="flex justify-end mt-1">
              <Select 
                value={segment.voiceChoice} 
                onValueChange={(v: SegmentVoiceChoice) => updateSegment(segment.id, { voiceChoice: v })}
              >
                <SelectTrigger className="w-[180px] h-8 text-xs bg-black/20 border-white/10">
                  <SelectValue placeholder="Select Voice" />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  <SelectItem value="defaultAI">Default AI Voice</SelectItem>
                  <SelectItem value="myVoice">My Voice Profile</SelectItem>
                  <SelectItem value="none">No Voice</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-white/5">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Top Text</Label>
              <Input 
                value={segment.innieLine || ''} 
                onChange={e => updateSegment(segment.id, { innieLine: e.target.value })}
                className="bg-black/20 border-white/10 focus-visible:ring-primary"
                placeholder="TOP TEXT (optional)"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Bottom Text</Label>
              <Input 
                value={segment.caption} 
                onChange={e => updateSegment(segment.id, { caption: e.target.value })}
                className="bg-black/40 border-white/20 font-bold text-lg font-display focus-visible:ring-primary h-12"
                placeholder="BOTTOM TEXT"
              />
            </div>
            {/* Meme live preview */}
            <div style={{position:'relative', background:'#111', borderRadius:'8px', overflow:'hidden', minHeight:'72px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-between', padding:'10px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <span style={{fontFamily:'Impact,Arial Black,sans-serif', textTransform:'uppercase', color:'white', textShadow:'2px 2px 0 #000,-2px -2px 0 #000,2px -2px 0 #000,-2px 2px 0 #000', fontSize:'1.1rem', textAlign:'center', letterSpacing:'1px', alignSelf:'flex-start', opacity: segment.innieLine ? 1 : 0.25}}>
                {segment.innieLine || 'TOP TEXT'}
              </span>
              <span style={{fontFamily:'Impact,Arial Black,sans-serif', textTransform:'uppercase', color:'white', textShadow:'2px 2px 0 #000,-2px -2px 0 #000,2px -2px 0 #000,-2px 2px 0 #000', fontSize:'1.1rem', textAlign:'center', letterSpacing:'1px', alignSelf:'flex-end', opacity: segment.caption ? 1 : 0.25}}>
                {segment.caption || 'BOTTOM TEXT'}
              </span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
