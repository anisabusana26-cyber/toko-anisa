import React, { useState, useRef, useEffect } from 'react';
import { useAuthStore, useChatStore } from '@/src/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { Send, User } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/src/lib/utils';

export default function Chat() {
  const { user } = useAuthStore();
  const { messages, addMessage } = useChatStore();
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    addMessage({
      id: `MSG-${Date.now()}`,
      senderId: user.id,
      senderName: user.name,
      text: newMessage,
      timestamp: new Date().toISOString(),
    });
    setNewMessage('');
  };

  return (
    <div className="p-8 bg-[#eff6ff] min-h-full flex flex-col font-sans">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-[#1e3a8a]">Komunikasi Karyawan</h2>
        <p className="text-[#3b82f6] mt-2 font-medium">Diskusikan hal penting dengan tim Anda.</p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-[#bfdbfe] shadow-sm rounded-2xl">
        <CardHeader className="border-b border-[#bfdbfe] bg-white">
          <CardTitle className="flex items-center gap-2 text-[#1e3a8a]">
            <User className="w-5 h-5 text-[#3b82f6]" />
            Grup Kasir & Admin
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-0 bg-[#eff6ff]/50">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-[#60a5fa] font-medium">
                Belum ada pesan. Mulai percakapan sekarang!
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.senderId === user?.id;
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col max-w-[70%]",
                      isMe ? "ml-auto items-end" : "items-start"
                    )}
                  >
                    <span className="text-xs text-[#3b82f6] mb-1 px-1 font-medium">
                      {isMe ? 'Anda' : msg.senderName} • {format(new Date(msg.timestamp), 'HH:mm')}
                    </span>
                    <div
                      className={cn(
                        "px-4 py-2 rounded-2xl",
                        isMe
                          ? "bg-[#1e3a8a] text-white rounded-tr-sm"
                          : "bg-white border border-[#bfdbfe] text-[#1e3a8a] rounded-tl-sm shadow-sm"
                      )}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-[#bfdbfe]">
            <form onSubmit={handleSend} className="flex gap-2">
              <Input
                placeholder="Ketik pesan Anda..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 h-12 border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
              />
              <Button type="submit" className="h-12 px-6 bg-[#1e3a8a] hover:bg-[#1e40af] text-white rounded-xl">
                <Send className="w-5 h-5 mr-2" />
                Kirim
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
