import { motion, AnimatePresence } from "framer-motion";
import { Plus, GripHorizontal, FileText } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { VideoPreview } from "@/components/VideoPreview";
import { SegmentCard } from "@/components/SegmentCard";
import { useEditorStore } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function EditorPage() {
  const { name, introText, outroText, segments, setProjectState, addSegment } = useEditorStore();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar />
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top Header */}
        <header className="h-20 shrink-0 border-b border-white/5 bg-black/40 backdrop-blur-md px-8 flex items-center justify-between z-10">
          <div className="flex-1 max-w-xl">
            <Input 
              value={name} 
              onChange={(e) => setProjectState({ name: e.target.value })}
              className="text-2xl font-display font-bold bg-transparent border-none shadow-none focus-visible:ring-0 px-0 h-auto text-foreground/90 placeholder:text-foreground/30"
              placeholder="My Meme Compilation..."
            />
          </div>
        </header>

        {/* Scrollable Editor Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-8 pb-32 z-0 relative">
          
          <div className="max-w-4xl mx-auto space-y-8">
            
            {/* Intro Block */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-2 bg-black/40 p-6 rounded-2xl border-l-4 border-l-amber-500 border-t border-r border-b border-white/5 shadow-lg">
               <div className="flex items-center gap-2 text-amber-500 ml-2">
                 <FileText className="w-4 h-4" />
                 <span className="text-sm font-bold uppercase tracking-widest">Intro</span>
               </div>
               <Textarea 
                 placeholder="Optional intro narration (e.g. 'Meanwhile, at the office...')"
                 value={introText}
                 onChange={(e) => setProjectState({ introText: e.target.value })}
                 className="bg-black/20 border-white/10 focus-visible:ring-amber-500/50 h-20 resize-none rounded-xl mt-2"
               />
            </motion.div>

            {/* Segments List */}
            <div className="space-y-6">
              <AnimatePresence>
                {segments.map((segment, index) => (
                  <motion.div
                    key={segment.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  >
                    <SegmentCard segment={segment} index={index} total={segments.length} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Add Button */}
            <motion.button 
              layout
              onClick={addSegment}
              className="w-full py-6 rounded-2xl border-2 border-dashed border-white/10 hover:border-primary/50 hover:bg-primary/5 text-muted-foreground hover:text-primary transition-all flex flex-col items-center justify-center gap-2 group"
            >
              <div className="w-10 h-10 rounded-full bg-white/5 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                <Plus className="w-6 h-6" />
              </div>
              <span className="font-bold tracking-wide">Add Meme Clip</span>
            </motion.button>

            {/* Outro Block */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-2 pt-2 bg-black/40 p-6 rounded-2xl border-l-4 border-l-blue-500 border-t border-r border-b border-white/5 shadow-lg mt-8">
               <div className="flex items-center gap-2 text-blue-500 ml-2">
                 <FileText className="w-4 h-4" />
                 <span className="text-sm font-bold uppercase tracking-widest">Outro</span>
               </div>
               <Textarea 
                 placeholder="Optional outro narration (e.g. 'Like and subscribe for more memes!')"
                 value={outroText}
                 onChange={(e) => setProjectState({ outroText: e.target.value })}
                 className="bg-black/20 border-white/10 focus-visible:ring-blue-500/50 h-20 resize-none rounded-xl mt-2"
               />
            </motion.div>

          </div>
        </div>
      </main>

      <VideoPreview />
    </div>
  );
}
