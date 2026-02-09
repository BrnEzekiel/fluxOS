"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils'; // Import cn

interface ChatHistoryProps {
  history: { role: string; content: string }[];
  className?: string;
  isLoading?: boolean;
}

const TypingIndicator = () => (
  <div className="flex items-center gap-1">
    <span className="h-2 w-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '0ms' }} />
    <span className="h-2 w-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '120ms' }} />
    <span className="h-2 w-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '240ms' }} />
  </div>
);

export const ChatHistory: React.FC<ChatHistoryProps> = ({ history, className, isLoading }) => {
  return (
    <div className={cn("flex flex-col gap-3 p-2", className)}>
      <AnimatePresence>
        {history.map((message, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role !== 'user' && (
              <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-xs font-semibold text-white">
                FX
              </div>
            )}
            <div className={`max-w-[85%] text-sm leading-relaxed ${
              message.role === 'user' ? 'text-right' : 'text-left'
            }`}>
              <div className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
                {message.role === 'user' ? 'You' : 'Flux'}
              </div>
              <div className={`p-3 rounded-2xl shadow-sm ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-br-none'
                  : 'bg-muted/80 text-foreground rounded-bl-none border border-border/40'
              }`}>
                <p className="whitespace-pre-wrap">
                  {message.content}
                </p>
              </div>
            </div>
            {message.role === 'user' && (
              <div className="h-8 w-8 shrink-0 rounded-full bg-muted border border-border/60 flex items-center justify-center text-xs font-semibold text-foreground">
                Y
              </div>
            )}
          </motion.div>
        ))}
        {isLoading && (
          <motion.div
            key="typing"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex items-start gap-3 justify-start"
          >
            <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-xs font-semibold text-white">
              FX
            </div>
            <div className="max-w-[85%] text-sm">
              <div className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
                Flux
              </div>
              <div className="p-3 rounded-2xl bg-muted/80 text-foreground rounded-bl-none border border-border/40">
                <TypingIndicator />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
