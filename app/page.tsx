'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useFluxEngine } from '@/hooks/use-flux-engine';
import { DynamicRenderer } from '@/components/dynamic-renderer';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button'; // Import the custom Button component
import { Loader2, Mic, Send, XCircle, Code, MessageSquare, History, ShieldAlert, Zap, Settings, LogOut, User, Bell, Plus, Menu, X, Trash2, ArrowUpAZ, ArrowDownAZ } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { Textarea } from '@/components/ui/textarea';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useTheme } from 'next-themes';
import { ModeToggle } from '@/components/mode-toggle';
import { ChatHistory } from '@/components/chat-history';
import dynamic from 'next/dynamic';

function _FluxOS() {
  const {
    command,
    setCommand,
    isLoading,
    displayComponents,
    backgroundUrl,
    deepThinking,
    setDeepThinking,
    submitCommand,
    navigateHistory,
    resetWorkspace,
    uiHistory,
    currentHistoryIndex,
    layoutClassName,
    temperature,
    setTemperature,
    setHistoryIndex,
    history,
    historySortOrder,
    setHistorySortOrder,
    deleteHistoryItem
  } = useFluxEngine();

  const { theme, setTheme } = useTheme(); // For theme toggle in settings

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  const inputRef = useRef<HTMLInputElement>(null);
  const [isViewingCode, setIsViewingCode] = useState(false);
  const [isViewingPrompt, setIsViewingPrompt] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  // States for functionality buttons
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // State for browser dependent features
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (transcript) {
      setCommand(transcript);
    }
  }, [transcript, setCommand]);

  useEffect(() => {
    if (!listening && transcript) {
      submitCommand();
      resetTranscript();
    }
  }, [listening, transcript, submitCommand, resetTranscript]);

  const handleVoiceInput = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: false, language: 'en-US' });
    }
  };

  const handleCommandSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (transcript && listening) {
      SpeechRecognition.stopListening();
    }
    submitCommand();
  };

  const handleSelectHistoryItem = (index: number) => {
    setHistoryIndex(index);
    // Sidebar can handle its own collapse after selection
  };

  const currentSystemInstruction = uiHistory[currentHistoryIndex]?.systemInstruction || 'No system instruction available.';
  const currentFullPrompt = uiHistory[currentHistoryIndex]?.fullPrompt || 'No prompt history available.';

  // Mock suggestions for the sample layout - these would ideally come from model/data
  const mockSuggestions = [
    { icon: <History size={14} />, text: "Summarize recent activity" },
    { icon: <ShieldAlert size={14} />, text: "Identify security risks" },
    { icon: <Zap size={14} />, text: "Generate new feature ideas" }
  ];

  return (
    <div className="flex h-screen w-full bg-[#030712] text-gray-100 font-sans overflow-hidden">
      <Toaster richColors />

      {/* FULLY VERTICAL SIDEBAR */}
      <aside
        className={cn(
          "bg-[#030712] border-r border-gray-800 transition-all duration-300 flex flex-col z-30",
          sidebarCollapsed ? 'w-20' : 'w-72'
        )}
      >
        <div className="p-4 flex items-center justify-between border-b border-gray-800 h-16">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2 font-bold text-white px-2">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center text-[10px]">AI</div>
              Assistant
            </div>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={cn("p-2 hover:bg-gray-800 rounded-lg transition-colors", sidebarCollapsed ? 'mx-auto' : '')}
          >
            {sidebarCollapsed ? <Menu size={20} /> : <X size={20} />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          <button
            onClick={() => {
              resetWorkspace();
              setSidebarCollapsed(true); // Collapse after new chat
            }}
            className={cn("flex items-center gap-3 w-full p-3 bg-blue-600/20 text-blue-300 border border-blue-600 rounded-xl hover:bg-blue-600/30 transition-all text-sm font-medium", sidebarCollapsed ? 'justify-center' : '')}
          >
            <Plus size={18} />
            {!sidebarCollapsed && <span>New Chat</span>}
          </button>

          <div className="space-y-1">
            {!sidebarCollapsed && <div className="px-3 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest flex justify-between items-center">
              <span>Session History</span>
              <button onClick={() => setHistorySortOrder(historySortOrder === 'asc' ? 'desc' : 'asc')} className="hover:text-white transition-colors">
                {historySortOrder === 'asc' ? <ArrowUpAZ size={12} /> : <ArrowDownAZ size={12} />}
              </button>
            </div>}
            {uiHistory.length > 0 ? (
              uiHistory
                .map((item, index) => ({ item, index })) // Keep original index
                .sort((a, b) => historySortOrder === 'asc' ? a.index - b.index : b.index - a.index)
                .map(({ item, index }) => (
                <div key={index} className="group relative flex items-center">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant={index === currentHistoryIndex ? "secondary" : "ghost"}
                          onClick={() => {
                            handleSelectHistoryItem(index);
                            setSidebarCollapsed(true); // Collapse after selecting history
                          }}
                          className={cn("flex items-center gap-3 w-full p-3 text-sm text-gray-400 hover:bg-white/5 rounded-lg cursor-pointer transition-all pr-8",
                            sidebarCollapsed ? 'justify-center' : 'truncate')}
                        >
                          <MessageSquare size={16} className="shrink-0" />
                          {!sidebarCollapsed && <span className="truncate">{item.command}</span>}
                        </Button>
                      </TooltipTrigger>
                      {sidebarCollapsed && <TooltipContent side="right">{item.command}</TooltipContent>}
                    </Tooltip>
                  </TooltipProvider>
                  {!sidebarCollapsed && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setItemToDelete(index);
                      }}
                      className="absolute right-2 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))
            ) : (
              !sidebarCollapsed && <p className="text-muted-foreground text-sm px-3">No history yet.</p>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-gray-800 space-y-1">
          <button
            onClick={() => {
              setIsSettingsOpen(true);
              setSidebarCollapsed(true);
            }}
            className={cn("flex items-center gap-3 w-full p-3 text-sm text-gray-400 hover:bg-white/5 rounded-lg transition-colors", sidebarCollapsed ? 'justify-center' : '')}>
            <Settings size={18} />
            {!sidebarCollapsed && <span>Settings</span>}
          </button>
          <div
            className={cn("flex items-center gap-3 w-full p-3 text-sm text-gray-500 rounded-lg", sidebarCollapsed ? 'justify-center' : '')}
            aria-disabled
          >
            <LogOut size={18} />
            {!sidebarCollapsed && <span>Auth disabled</span>}
          </div>
        </div>
      </aside>

      {/* RIGHT SIDE: HEADER + MAIN + INPUT */}
      <div className="flex-1 flex flex-col relative h-full min-w-0">

        {/* HEADER */}
        <header className="h-16 border-b border-gray-800 flex items-center justify-between px-6 bg-[#030712]/50 backdrop-blur-sm z-20">
          <div className="text-sm text-gray-400 font-medium">
            Project: <span className="text-white ml-1">FluxOS</span> {/* Adapted project name */}
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsNotificationsOpen(true)}
              className="p-2 text-gray-400 hover:text-white transition-colors">
              <Bell size={20} />
            </button>
            <div
              onClick={() => setIsProfileOpen(true)}
              className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 border border-gray-700 flex items-center justify-center cursor-pointer">
              <User size={16} />
            </div>
          </div>
        </header>

        {/* MAIN CONTENT AREA (Scrollable) */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative flex flex-col items-stretch">
          {/* Subtle Background Glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-64 bg-blue-600/5 blur-[120px] pointer-events-none" />

          <div className="w-full z-10 space-y-8 flex flex-col items-stretch">

            {/* Chat History Log */}
            {(history.length > 0 || isLoading) && (
              <ChatHistory history={history} isLoading={isLoading} className="w-full max-w-5xl mx-auto" />
            )}

            <AnimatePresence mode="wait">
              {displayComponents.length > 0 ? (
                <motion.div
                  key="dynamic-ui"
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -50 }}
                  transition={{ duration: 0.5 }}
                  className="z-10 w-full flex-grow flex flex-col justify-start pb-20 items-stretch"
                >
                  <motion.div
                    layout
                    layoutId="morph-surface"
                    className="morph-surface"
                    initial={{ opacity: 0.6, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 18 }}
                  >
                    <div className="morph-orb morph-orb-left" />
                    <div className="morph-orb morph-orb-right" />
                    <DynamicRenderer components={displayComponents} layoutClassName={layoutClassName} />
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  key="initial-screen"
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={{
                    visible: { transition: { staggerChildren: 0.1 } },
                    hidden: { transition: { staggerChildren: 0.05, staggerDirection: -1 } },
                  }}
                  className="relative flex flex-col justify-center flex-grow pt-16 pb-20 w-full items-stretch"
                >
                  <motion.h1
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0 }
                    }}
                    className="mt-8 text-3xl font-bold text-foreground drop-shadow-lg md:text-5xl text-center"
                  >
                    FluxOS
                  </motion.h1>
                  <motion.p
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0 }
                    }}
                    className="mt-2 text-lg text-muted-foreground md:text-xl text-center"
                  >
                    The Adaptive Interface
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Prompt Suggestions - Adapted from sample but using FluxOS command for now */}
            {!displayComponents.length && (
                <div className="flex flex-wrap justify-center gap-3 pt-8">
                    {mockSuggestions.map((s, i) => (
                        <button
                            key={i}
                            className="flex items-center gap-2 px-4 py-2 bg-gray-900/50 border border-gray-800 rounded-full text-xs text-gray-400 hover:text-white hover:border-gray-600 hover:scale-[1.02] hover:shadow-md transition-all"
                            onClick={() => setCommand(s.text)}
                        >
                            {s.icon}
                            {s.text}
                        </button>
                    ))}
                </div>
            )}
          </div>
        </main>

        {/* FIXED INPUT AREA (Bottom) */}
        <div className="w-full border-t border-gray-800 bg-[#030712] p-6 flex flex-col items-center z-20">
          <div className="w-full max-w-3xl">
            <div className="bg-[#111827] border border-gray-700/50 rounded-2xl flex items-center px-4 py-3 shadow-2xl focus-within:border-blue-500/50 transition-all">
              <input
                type="text"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCommandSubmit()}
                placeholder={listening ? 'Listening...' : 'Ask a follow-up question...'}
                className="bg-transparent flex-1 outline-none text-sm px-2 py-1"
              />
              <div className="flex items-center gap-2 text-gray-500">
                {isMounted && browserSupportsSpeechRecognition && (
                  <button onClick={handleVoiceInput} className="p-2 hover:text-white transition-colors"><Mic size={18} /></button>
                )}
                <button
                  onClick={handleCommandSubmit}
                  disabled={isLoading || (!command && !transcript)}
                  className={cn("p-2 rounded-xl transition-all", isLoading || (!command && !transcript) ? 'bg-gray-800 text-gray-600 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-500')}
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-8 text-[11px] text-gray-500 font-medium uppercase tracking-wider">
              <div className="flex items-center gap-3 cursor-pointer hover:text-gray-300">
                <Switch
                  id="deep-thinking-mode"
                  checked={deepThinking}
                  onCheckedChange={setDeepThinking}
                  disabled={isLoading}
                />
                <Label htmlFor="deep-thinking-mode">Deep Thinking</Label>
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="creativity-slider">Creativity ({temperature.toFixed(1)})</Label>
                <Slider
                  id="creativity-slider"
                  min={0}
                  max={1}
                  step={0.1}
                  value={[temperature]}
                  onValueChange={(val) => setTemperature(val[0])}
                  className="w-24"
                  disabled={isLoading}
                />
              </div>
             <div className="flex items-center justify-between">
              <Label htmlFor="history-sort">History Sort Order</Label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">{historySortOrder === 'asc' ? 'Oldest First' : 'Newest First'}</span>
                <Switch
                  id="history-sort"
                  checked={historySortOrder === 'desc'}
                  onCheckedChange={(checked) => setHistorySortOrder(checked ? 'desc' : 'asc')}
                />
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #374151; }
      `}} />

      {/* Code Viewer Dialog */}
      <Dialog open={isViewingCode} onOpenChange={setIsViewingCode}>
        <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Generated UI Code</DialogTitle>
            <DialogDescription>
              This is the React code that generated the current UI.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-grow overflow-auto rounded-md bg-gray-900 p-4 font-mono text-sm text-gray-50">
            <pre>
              <code>
                {uiHistory[currentHistoryIndex]?.components ? JSON.stringify(uiHistory[currentHistoryIndex].components, null, 2) : '// No components to display code for.'}
              </code>
            </pre>
          </div>
          <Button onClick={() => navigator.clipboard.writeText(JSON.stringify(uiHistory[currentHistoryIndex]?.components, null, 2) || '')}>
            Copy Code
          </Button>
        </DialogContent>
      </Dialog>

      {/* Prompt Viewer Dialog */}
      <Dialog open={isViewingPrompt} onOpenChange={setIsViewingPrompt}>
        <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Gemini Prompt & System Instruction</DialogTitle>
            <DialogDescription>
              The full prompt sent to Gemini and its system instruction for the current UI.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-grow overflow-auto rounded-md bg-gray-900 p-4 font-mono text-sm text-gray-50">
            <pre>
              <code>
                {currentSystemInstruction}
              </code>
            </pre>
          </div>
          <Button onClick={() => navigator.clipboard.writeText(`System Instruction:\n${currentSystemInstruction}\n\nUser Prompt:\n${currentFullPrompt}`)}>
            Copy Prompt
          </Button>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>Manage your application settings.</DialogDescription>
          </DialogHeader>
          <motion.div // Added framer-motion for morphing effect
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4 py-4"
          >
            <div className="flex items-center justify-between">
              <Label htmlFor="dark-mode">Dark Mode</Label>
              <ModeToggle />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="deep-thinking-mode">Deep Thinking</Label>
              <Switch
                id="deep-thinking-mode"
                checked={deepThinking}
                onCheckedChange={setDeepThinking}
                disabled={isLoading}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="creativity-slider">Creativity ({temperature.toFixed(1)})</Label>
              <Slider
                id="creativity-slider"
                min={0}
                max={1}
                step={0.1}
                value={[temperature]}
                onValueChange={(val) => setTemperature(val[0])}
                className="w-24"
                disabled={isLoading}
              />
            </div>
             <div className="flex items-center justify-between">
              <Label htmlFor="history-sort">History Sort Order</Label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">{historySortOrder === 'asc' ? 'Oldest First' : 'Newest First'}</span>
                <Switch
                  id="history-sort"
                  checked={historySortOrder === 'desc'}
                  onCheckedChange={(checked) => setHistorySortOrder(checked ? 'desc' : 'asc')}
                />
              </div>
            </div>
            <p className="text-sm text-gray-400">Placeholder for other settings like API Keys, Preferences.</p>
          </motion.div>
        </DialogContent>
      </Dialog>

      {/* Notifications Dialog */}
      <Dialog open={isNotificationsOpen} onOpenChange={setIsNotificationsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Notifications</DialogTitle>
            <DialogDescription>Your recent activities and alerts.</DialogDescription>
          </DialogHeader>
          <motion.div // Added framer-motion for morphing effect
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4 py-4"
          >
            <div className="flex items-center gap-2 text-gray-400 p-2 border border-gray-700 rounded-md">
              <Bell size={16} className="text-blue-400" />
              <span>New feature: Collapsible Sidebar!</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400 p-2 border border-gray-700 rounded-md">
              <Code size={16} className="text-green-400" />
              <span>UI generated successfully.</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400 p-2 border border-gray-700 rounded-md">
              <ShieldAlert size={16} className="text-yellow-400" />
              <span>Build completed with warnings.</span>
            </div>
            <Button className="w-full mt-4" onClick={() => toast.info("Clearing notifications not yet implemented")}>Clear All</Button>
          </motion.div>
        </DialogContent>
      </Dialog>

      {/* Profile Dialog */}
      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>User Profile</DialogTitle>
            <DialogDescription>Your user information.</DialogDescription>
          </DialogHeader>
          <motion.div // Added framer-motion for morphing effect
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4 py-4 text-center"
          >
            <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 border border-gray-700 flex items-center justify-center mx-auto text-white text-3xl font-bold">
              G
            </div>
            <p className="text-lg font-semibold text-white">Guest User</p>
          </motion.div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={itemToDelete !== null} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this chat session from your history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => {
                if (itemToDelete !== null) {
                  deleteHistoryItem(itemToDelete);
                  setItemToDelete(null);
                  toast.success("Session deleted");
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

const DynamicFluxOS = dynamic(() => Promise.resolve(_FluxOS), { ssr: false });

export default DynamicFluxOS;
