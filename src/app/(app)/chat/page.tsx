"use client";

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, Mic, Loader2 } from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import { aiChatAdvisor, type AIChatAdvisorOutput } from '@/ai/flows/ai-chat-advisor';
import { cn } from '@/lib/utils';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import AgriSenseAIIcon from '@/components/agrisense-ai-icon';

interface Message {
  text: string;
  sender: 'user' | 'ai';
}

export default function ChatPage() {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const userAvatar = PlaceHolderImages.find((p) => p.id === 'user-avatar');

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = { text: input, sender: 'user' };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response: AIChatAdvisorOutput = await aiChatAdvisor({
        query: input,
        language: language,
      });
      const aiMessage: Message = { text: response.advice, sender: 'ai' };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: Message = { text: 'Sorry, I encountered an error. Please try again.', sender: 'ai' };
      setMessages((prev) => [...prev, errorMessage]);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col">
      <Card className="flex-1 flex flex-col">
        <CardHeader>
          <CardTitle>{t('aiChatAdvisor')}</CardTitle>
        </CardHeader>
        <CardContent ref={scrollAreaRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                "flex items-start gap-3",
                message.sender === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {message.sender === 'ai' && (
                <Avatar className="w-8 h-8 border">
                   <div className="w-full h-full flex items-center justify-center bg-primary text-primary-foreground">
                    <AgriSenseAIIcon className="w-5 h-5" />
                  </div>
                </Avatar>
              )}
              <div
                className={cn(
                  "max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-xl",
                  message.sender === 'user'
                    ? 'bg-primary text-primary-foreground rounded-br-none'
                    : 'bg-muted rounded-bl-none'
                )}
              >
                <p className="text-sm">{message.text}</p>
              </div>
              {message.sender === 'user' && userAvatar && (
                <Avatar className="w-8 h-8 border">
                  <AvatarImage src={userAvatar.imageUrl} alt="User" />
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
           {isLoading && (
              <div className="flex items-start gap-3 justify-start">
                <Avatar className="w-8 h-8 border">
                  <div className="w-full h-full flex items-center justify-center bg-primary text-primary-foreground">
                    <AgriSenseAIIcon className="w-5 h-5" />
                  </div>
                </Avatar>
                <div className="max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-xl bg-muted rounded-bl-none flex items-center">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
        </CardContent>
        <div className="p-4 border-t">
          <div className="flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={t('chatPlaceholder')}
              className="flex-1"
              disabled={isLoading}
            />
            <Button variant="outline" size="icon" className="shrink-0" disabled={isLoading}>
              <Mic className="h-5 w-5" />
            </Button>
            <Button onClick={handleSend} size="icon" className="shrink-0" disabled={isLoading}>
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
