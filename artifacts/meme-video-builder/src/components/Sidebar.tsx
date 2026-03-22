import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Save, FolderOpen, LayoutTemplate, Mic, Plus, Trash2, Settings, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { useEditorStore } from "@/lib/store";
import { 
  useListProjects, useCreateProject, useUpdateProject, useDeleteProject,
  useListTemplates, useCreateTemplate, useDeleteTemplate,
  useListVoiceProfiles, useCreateVoiceProfile, useDeleteVoiceProfile 
} from "@workspace/api-client-react";

export function Sidebar() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const editorState = useEditorStore();

  // Queries
  const { data: projects = [], isLoading: isLoadingProjects } = useListProjects();
  const { data: templates = [], isLoading: isLoadingTemplates } = useListTemplates();
  const { data: voiceProfiles = [], isLoading: isLoadingVoices } = useListVoiceProfiles();

  // Mutations
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();
  
  const createTemplate = useCreateTemplate();
  const deleteTemplate = useDeleteTemplate();

  const createVoice = useCreateVoiceProfile();
  const deleteVoice = useDeleteVoiceProfile();

  // Local state for Modals
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  
  // Voice Profile Form State
  const [newVoiceName, setNewVoiceName] = useState("");
  const [voiceSettings, setVoiceSettings] = useState({ pitch: 1, rate: 1, volume: 1 });

  const handleSaveProject = async () => {
    try {
      const payload = {
        name: editorState.name,
        introText: editorState.introText,
        outroText: editorState.outroText,
        segments: JSON.stringify(editorState.segments),
        voiceProfileId: editorState.voiceProfileId
      };

      if (editorState.projectId) {
        await updateProject.mutateAsync({ id: editorState.projectId, data: payload });
        toast({ title: "Project updated!" });
      } else {
        const res = await createProject.mutateAsync({ data: payload });
        editorState.setProjectState({ projectId: res.id });
        toast({ title: "Project saved!" });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
    } catch (e) {
      toast({ title: "Failed to save project", variant: "destructive" });
    }
  };

  const handleSaveTemplate = async () => {
    try {
      await createTemplate.mutateAsync({
        data: {
          name: `${editorState.name} (Template)`,
          segments: JSON.stringify(editorState.segments),
          introText: editorState.introText,
          outroText: editorState.outroText,
          voiceChoice: "defaultAI"
        }
      });
      toast({ title: "Template saved!" });
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
    } catch (e) {
      toast({ title: "Failed to save template", variant: "destructive" });
    }
  };

  const handleCreateVoiceProfile = async () => {
    if (!newVoiceName) return;
    try {
      await createVoice.mutateAsync({
        data: {
          name: newVoiceName,
          voiceSettings: JSON.stringify(voiceSettings)
        }
      });
      setNewVoiceName("");
      toast({ title: "Voice profile created!" });
      queryClient.invalidateQueries({ queryKey: ["/api/voice-profiles"] });
    } catch (e) {
      toast({ title: "Failed to create voice profile", variant: "destructive" });
    }
  };

  const playVoicePreview = () => {
    if (!window.speechSynthesis) return toast({ title: "Speech synthesis not supported", variant: "destructive" });
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance("This is what my voice sounds like. Pretty cool, right?");
    utterance.pitch = voiceSettings.pitch;
    utterance.rate = voiceSettings.rate;
    utterance.volume = voiceSettings.volume;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="w-64 h-screen border-r border-white/10 bg-black/40 backdrop-blur-md flex flex-col shrink-0 relative z-20">
      <div className="p-6">
        <h1 className="text-2xl font-display font-black text-transparent bg-clip-text bg-gradient-to-br from-primary to-blue-500 mb-6 leading-tight">
          AI Meme<br/>Video Builder
        </h1>
        
        <div className="space-y-1">
          <Button 
            onClick={handleSaveProject} 
            disabled={createProject.isPending || updateProject.isPending}
            className="w-full justify-start gap-4 h-12 bg-transparent hover:bg-white/5 border-transparent hover:border-l-primary border-l-4 border-y-0 border-r-0 rounded-none transition-all text-foreground/80 hover:text-foreground" variant="ghost"
          >
            {(createProject.isPending || updateProject.isPending) ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            <span className="font-semibold text-sm">Quick Save</span>
          </Button>

          <div className="h-px w-full bg-white/5 my-2"></div>

          <Dialog open={isProjectsOpen} onOpenChange={setIsProjectsOpen}>
            <DialogTrigger asChild>
              <Button className="w-full justify-start gap-4 h-12 bg-transparent hover:bg-white/5 border-transparent hover:border-l-primary border-l-4 border-y-0 border-r-0 rounded-none transition-all text-foreground/80 hover:text-foreground" variant="ghost">
                <FolderOpen className="w-5 h-5" /> <span className="font-semibold text-sm">My Projects</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 text-foreground max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">Saved Projects</DialogTitle>
              </DialogHeader>
              <div className="flex justify-between items-center my-4">
                 <Button onClick={() => { editorState.clearProject(); setIsProjectsOpen(false); }} variant="outline" size="sm">
                   <Plus className="w-4 h-4 mr-2"/> New Project
                 </Button>
              </div>
              <ScrollArea className="h-[400px] pr-4">
                {isLoadingProjects ? <div className="text-center py-8 text-muted-foreground">Loading...</div> : 
                 projects.length === 0 ? <div className="text-center py-8 text-muted-foreground">No projects found.</div> :
                 <div className="space-y-3">
                  {projects.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors">
                      <div>
                        <h4 className="font-bold text-lg">{p.name}</h4>
                        <p className="text-xs text-muted-foreground">Last updated: {new Date(p.updatedAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="secondary" size="sm" onClick={() => { editorState.loadProject(p); setIsProjectsOpen(false); }}>
                          Load
                        </Button>
                        <Button variant="destructive" size="icon" onClick={() => {
                          deleteProject.mutate({ id: p.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/projects"] }) });
                        }}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>}
              </ScrollArea>
            </DialogContent>
          </Dialog>

          <Dialog open={isTemplatesOpen} onOpenChange={setIsTemplatesOpen}>
            <DialogTrigger asChild>
              <Button className="w-full justify-start gap-4 h-12 bg-transparent hover:bg-white/5 border-transparent hover:border-l-primary border-l-4 border-y-0 border-r-0 rounded-none transition-all text-foreground/80 hover:text-foreground" variant="ghost">
                <LayoutTemplate className="w-5 h-5" /> <span className="font-semibold text-sm">Templates</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 text-foreground max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">Templates</DialogTitle>
              </DialogHeader>
              <Button onClick={handleSaveTemplate} disabled={createTemplate.isPending} className="my-4 w-full bg-gradient-to-r from-primary to-blue-600 hover:opacity-90">
                {createTemplate.isPending ? "Saving..." : "Save Current as Template"}
              </Button>
              <ScrollArea className="h-[400px] pr-4">
                {isLoadingTemplates ? <div className="text-center py-8 text-muted-foreground">Loading...</div> : 
                 templates.length === 0 ? <div className="text-center py-8 text-muted-foreground">No templates found.</div> :
                 <div className="space-y-3">
                  {templates.map(t => (
                    <div key={t.id} className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors">
                      <h4 className="font-bold">{t.name}</h4>
                      <div className="flex gap-2">
                        <Button variant="secondary" size="sm" onClick={() => {
                           try {
                             const segs = JSON.parse(t.segments);
                             editorState.setProjectState({ segments: segs, introText: t.introText || '', outroText: t.outroText || '' });
                             setIsTemplatesOpen(false);
                             toast({ title: "Template applied!" });
                           } catch (e) {}
                        }}>
                          Apply
                        </Button>
                        <Button variant="destructive" size="icon" onClick={() => {
                          deleteTemplate.mutate({ id: t.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/templates"] }) });
                        }}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>}
              </ScrollArea>
            </DialogContent>
          </Dialog>

          <div className="h-px w-full bg-white/5 my-2"></div>

          <Dialog open={isVoiceOpen} onOpenChange={setIsVoiceOpen}>
            <DialogTrigger asChild>
              <Button className="w-full justify-start gap-4 h-12 bg-transparent hover:bg-white/5 border-transparent hover:border-l-primary border-l-4 border-y-0 border-r-0 rounded-none transition-all text-foreground/80 hover:text-foreground" variant="ghost">
                <Mic className="w-5 h-5" /> <span className="font-semibold text-sm">Voice Profiles</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 text-foreground max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">Voice Lab</DialogTitle>
              </DialogHeader>
              
              <div className="grid grid-cols-2 gap-6 mt-4">
                {/* Create New Profile */}
                <div className="space-y-4 p-4 rounded-xl border border-white/10 bg-black/20">
                  <h3 className="font-bold text-lg flex items-center gap-2"><Settings className="w-5 h-5 text-primary"/> New Profile</h3>
                  <div className="space-y-2">
                    <Label>Profile Name</Label>
                    <Input placeholder="e.g. Chad Narrator" value={newVoiceName} onChange={e => setNewVoiceName(e.target.value)} className="bg-background" />
                  </div>
                  
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <div className="flex justify-between"><Label>Pitch</Label><span className="text-xs text-muted-foreground">{voiceSettings.pitch}</span></div>
                      <Slider value={[voiceSettings.pitch]} min={0} max={2} step={0.1} onValueChange={([v]) => setVoiceSettings(s => ({...s, pitch: v}))} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between"><Label>Speed</Label><span className="text-xs text-muted-foreground">{voiceSettings.rate}</span></div>
                      <Slider value={[voiceSettings.rate]} min={0.5} max={2} step={0.1} onValueChange={([v]) => setVoiceSettings(s => ({...s, rate: v}))} />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button variant="secondary" className="flex-1" onClick={playVoicePreview}>Test Voice</Button>
                    <Button className="flex-1 bg-primary hover:bg-primary/90 text-white" onClick={handleCreateVoiceProfile} disabled={createVoice.isPending || !newVoiceName}>
                      {createVoice.isPending ? "Saving..." : "Save Profile"}
                    </Button>
                  </div>
                </div>

                {/* List Existing */}
                <div className="space-y-4">
                  <h3 className="font-bold text-lg">Your Profiles</h3>
                  <ScrollArea className="h-[300px]">
                    {isLoadingVoices ? <div className="text-muted-foreground text-sm">Loading...</div> :
                     voiceProfiles.length === 0 ? <div className="text-muted-foreground text-sm">No profiles created yet.</div> :
                     <div className="space-y-2 pr-4">
                      {voiceProfiles.map(vp => (
                        <div key={vp.id} className={`p-3 rounded-lg border flex justify-between items-center transition-all ${editorState.voiceProfileId === vp.id ? 'border-primary bg-primary/10' : 'border-white/10 bg-white/5 hover:border-white/20'}`}>
                          <div>
                            <p className="font-medium text-sm">{vp.name}</p>
                          </div>
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" className="h-8 px-2 text-xs" onClick={() => editorState.setProjectState({ voiceProfileId: vp.id })}>
                              Select
                            </Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:bg-destructive/20 hover:text-destructive" onClick={() => {
                              deleteVoice.mutate({ id: vp.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/voice-profiles"] }) });
                            }}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                     </div>
                    }
                  </ScrollArea>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      <div className="mt-auto p-6 border-t border-white/10">
         <div className="flex items-center gap-3">
           <img src={`${import.meta.env.BASE_URL}images/default-avatar.png`} alt="User" className="w-10 h-10 rounded-full border-2 border-primary/50" />
           <div>
             <p className="text-sm font-medium">Creator Mode</p>
             <p className="text-xs text-muted-foreground text-green-400">Online</p>
           </div>
         </div>
      </div>
    </div>
  );
}
