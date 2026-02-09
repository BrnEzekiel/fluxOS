
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { DynamicComponent, DynamicFetchData } from '@/lib/schemas';

interface HistoryItem {
  role: string;
  content: string;
}

interface UiHistoryItem {
  components: DynamicComponent[];
  backgroundUrl: string | null;
  command: string;
  systemInstruction: string;
  fullPrompt: string;
  layoutClassName?: string;
}

interface UseFluxEngineProps {
  onSuccess?: () => void;
  onCommandStart?: () => void;
}

export function useFluxEngine({ onSuccess, onCommandStart }: UseFluxEngineProps = {}) {
  const [command, setCommand] = useState<string>('');
  const [renderedComponents, setRenderedComponents] = useState<DynamicComponent[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [deepThinking, setDeepThinking] = useState<boolean>(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [stagedComponents, setStagedComponents] = useState<DynamicComponent[]>([]);
  const [displayComponents, setDisplayComponents] = useState<DynamicComponent[]>([]);
  const [persona, setPersona] = useState<string>('');
  const [backgroundUrl, setBackgroundUrl] = useState<string | null>(null);
  const [uiHistory, setUiHistory] = useState<UiHistoryItem[]>([]);
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState<number>(-1);
  const [layoutClassName, setLayoutClassName] = useState<string | undefined>("w-full");
  const [temperature, setTemperature] = useState<number>(0.7);
  const [historySortOrder, setHistorySortOrder] = useState<'asc' | 'desc'>('desc');

  // Load history from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedUiHistory = localStorage.getItem('fluxos-ui-history');
      const savedChatHistory = localStorage.getItem('fluxos-chat-history');

      if (savedUiHistory) {
        try {
          const parsedUiHistory = JSON.parse(savedUiHistory);
          setUiHistory(parsedUiHistory);
          if (parsedUiHistory.length > 0) {
            const lastEntry = parsedUiHistory[parsedUiHistory.length - 1];
            setCurrentHistoryIndex(parsedUiHistory.length - 1);
            setDisplayComponents(lastEntry.components);
            setBackgroundUrl(lastEntry.backgroundUrl || null);
            setLayoutClassName(lastEntry.layoutClassName || undefined);
          }
        } catch (e) {
          console.error("Failed to load UI history", e);
        }
      }

      if (savedChatHistory) {
        try {
          setHistory(JSON.parse(savedChatHistory));
        } catch (e) {
          console.error("Failed to load chat history", e);
        }
      }
    }
  }, []);

  // Sync chat history to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined' && history.length > 0) {
      localStorage.setItem('fluxos-chat-history', JSON.stringify(history));
    }
  }, [history]);

  // Staggered component rendering
  useEffect(() => {
    if (stagedComponents.length > 0) {
      setDisplayComponents([]); // Clear before staggering
      let i = 0;
      const interval = setInterval(() => {
        setDisplayComponents((prev) => {
           // Avoid duplicates if interval fires rapidly
           if (prev.length >= stagedComponents.length) return prev;
           return [...prev, stagedComponents[i]];
        });
        i++;
        if (i >= stagedComponents.length) {
          clearInterval(interval);
        }
      }, 300);
      return () => clearInterval(interval);
    }
  }, [stagedComponents]);

  const executeTool = async (component: DynamicFetchData): Promise<string> => {
    console.log("Executing tool:", component.functionName, component.args);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Mock delay

    if (component.functionName === 'get_weather') {
      const location = component.args.location || 'Unknown';
      const temp = Math.floor(Math.random() * (30 - 10) + 10);
      const conditions = ['Sunny', 'Rainy', 'Cloudy', 'Windy'];
      const condition = conditions[Math.floor(Math.random() * conditions.length)];
      return JSON.stringify({ location, temperature: temp, condition, humidity: 60 });
    }

    if (component.functionName === 'get_stock_price') {
      const symbol = component.args.symbol || 'GOOGL';
      const price = (Math.random() * 200 + 100).toFixed(2);
      return JSON.stringify({ symbol, price: `${price}`, change: "+1.2%" });
    }

    return JSON.stringify({ error: "Unknown function" });
  };

  const submitCommand = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!command.trim()) return;

    if (onCommandStart) onCommandStart();
    setIsLoading(true);

    const cacheKey = JSON.stringify({ prompt: command, deepThinking, persona, temperature, image: selectedImage ? 'present' : 'absent' });
    const cachedResponse = localStorage.getItem(cacheKey);

    if (cachedResponse) {
      try {
        const { components, backgroundUrl, layoutClassName: cachedLayoutClassName } = JSON.parse(cachedResponse);
        setStagedComponents(components);
        setBackgroundUrl(backgroundUrl || null);
        setLayoutClassName(cachedLayoutClassName || "w-full");
        toast.success('Loaded from cache!');
        setIsLoading(false);
        setCommand('');
        setSelectedImage(null);
        if (onSuccess) onSuccess();
        return;
      } catch (error) {
        console.error("Cache parsing error", error);
        localStorage.removeItem(cacheKey);
      }
    }

    const newHistory = [...history, { role: 'user', content: command }];
    setHistory(newHistory);

    try {
      const fetchComponents = async (currentPrompt: string, currentHistory: any[], currentImage: string | null = null): Promise<any> => {
          const response = await fetch('/api/gemini', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt: currentPrompt,
              history: currentHistory,
              deepThinking,
              image: currentImage,
              persona,
              temperature
            }),
          });

          if (!response.ok) {
            const errorBody = await response.json();
            const errorMessage = errorBody.details || `HTTP error! status: ${response.status}`;
            if (response.status === 429) throw new Error(`Rate limit exceeded: ${errorMessage}`);
            throw new Error(`Gemini API Error: ${errorMessage}`);
          }
          return await response.json();
      };

      let { components, backgroundUrl, systemInstruction, fullPrompt, layoutClassName: newLayoutClassName } = await fetchComponents(command, newHistory.slice(-5), selectedImage);

      const fetchDataComponent = components.find((c: DynamicComponent) => c.type === 'FetchData');

      if (fetchDataComponent) {
        const toolResult = await executeTool(fetchDataComponent as DynamicFetchData);
        const toolPrompt = `Using this data: ${toolResult}, generate the final UI.`;
        const historyWithTool = [...newHistory, { role: 'assistant', content: `Checking tool ${fetchDataComponent.functionName}...` }];

        const secondResponse = await fetchComponents(toolPrompt, historyWithTool.slice(-5));
        components = secondResponse.components;
        backgroundUrl = secondResponse.backgroundUrl;
        systemInstruction = secondResponse.systemInstruction;
        fullPrompt = secondResponse.fullPrompt;
        newLayoutClassName = secondResponse.layoutClassName; // Update layoutClassName from second response
      }

      setStagedComponents(components);
      setBackgroundUrl(backgroundUrl || null);
      setLayoutClassName(newLayoutClassName || "w-full");

      console.log('Displaying components:', components); // Add this log
      setHistory(prev => [...prev, { role: 'assistant', content: `I assembled a morphing layout with ${components.length} components. Want the vibe adjusted (lighter, denser, or more cinematic)?` }]);
      toast.success('UI generated successfully!');

      const newHistoryEntry = { command, components, backgroundUrl, systemInstruction, fullPrompt, layoutClassName: newLayoutClassName || "w-full" };
      setUiHistory(prev => {
        const newHistoryList = [...prev.slice(0, currentHistoryIndex + 1), newHistoryEntry];
        setCurrentHistoryIndex(newHistoryList.length - 1);
        if (typeof window !== 'undefined') { // Guard localStorage access
          localStorage.setItem('fluxos-ui-history', JSON.stringify(newHistoryList));
        }
        return newHistoryList;
      });
      if (typeof window !== 'undefined') { // Guard localStorage access
        localStorage.setItem(cacheKey, JSON.stringify({ components, backgroundUrl, layoutClassName: newLayoutClassName || "w-full" }));
      }
      if (onSuccess) onSuccess();

    } catch (error) {
      console.error('Gemini API Error:', error);
      toast.error('Failed to generate UI. Please try again.');
    } finally {
      setIsLoading(false);
      setCommand('');
      setSelectedImage(null);
    }
  };

  const navigateHistory = (direction: 'prev' | 'next') => {
    let newIndex = currentHistoryIndex;
    if (direction === 'prev') newIndex = Math.max(0, currentHistoryIndex - 1);
    else newIndex = Math.min(uiHistory.length - 1, currentHistoryIndex + 1);

    setCurrentHistoryIndex(newIndex);
    const entry = uiHistory[newIndex];
    if (entry) {
      setDisplayComponents(entry.components);
      setBackgroundUrl(entry.backgroundUrl || null);
      setLayoutClassName(entry.layoutClassName || undefined);
      setCommand(entry.command);
    }
  };

  const resetWorkspace = () => {
    setDisplayComponents([]);
    setUiHistory([]);
    setHistory([]);
    setCurrentHistoryIndex(-1);
    setBackgroundUrl(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('fluxos-chat-history');
      localStorage.removeItem('fluxos-ui-history');
    }
  };

  const deleteHistoryItem = (index: number) => {
    setUiHistory(prev => {
      const newList = prev.filter((_, i) => i !== index);
      if (typeof window !== 'undefined') {
        localStorage.setItem('fluxos-ui-history', JSON.stringify(newList));
      }
      return newList;
    });

    // If we deleted the currently active item, reset or move selection
    if (index === currentHistoryIndex) {
      resetWorkspace(); // Or smarter logic to select adjacent
    } else if (index < currentHistoryIndex) {
      setCurrentHistoryIndex(prev => prev - 1);
    }
  };

  const setHistoryIndex = useCallback((index: number) => {
    const entry = uiHistory[index];
    if (entry) {
      setCurrentHistoryIndex(index);
      setDisplayComponents(entry.components);
      setBackgroundUrl(entry.backgroundUrl || null);
      setLayoutClassName(entry.layoutClassName || undefined);
      setCommand(entry.command); // Update command input field with history item's command
    }
  }, [uiHistory, setCurrentHistoryIndex, setDisplayComponents, setBackgroundUrl, setLayoutClassName, setCommand]);

  return {
    command, setCommand,
    isLoading,
    history,
    deepThinking, setDeepThinking,
    selectedImage, setSelectedImage,
    displayComponents,
    persona, setPersona,
    backgroundUrl,
    uiHistory,
    currentHistoryIndex,
    layoutClassName,
    temperature, setTemperature,
    submitCommand,
    navigateHistory,
    resetWorkspace,
    setHistoryIndex, // Export the new function
    historySortOrder, setHistorySortOrder,
    deleteHistoryItem
  };
}
