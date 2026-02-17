import { useEffect, useRef, useState } from "react";
import { useParams } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMessages, useSendMessage, useContacts } from "@/hooks/use-chat";
import { Sidebar } from "@/components/Sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Phone, MoreVertical, Paperclip, Smile } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Chat() {
  const { id: contactId } = useParams();
  const { user } = useAuth();
  const { data: contacts } = useContacts();
  const contact = contacts?.find(c => c.id === contactId);
  
  const { data: messages, isLoading } = useMessages(contactId || null);
  const { mutate: sendMessage, isPending: isSending } = useSendMessage();
  
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !contactId) return;

    sendMessage(
      { receiverId: contactId, content: inputValue },
      {
        onSuccess: () => {
          setInputValue("");
        },
      }
    );
  };

  if (!contactId) {
    return (
      <div className="flex h-screen bg-background overflow-hidden">
        <div className="w-80 md:w-96 flex-shrink-0">
          <Sidebar />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-muted/20">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6 animate-in fade-in zoom-in duration-500">
            <Send className="w-10 h-10 text-primary ml-1" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight mb-2">Welcome Back!</h2>
          <p className="text-muted-foreground max-w-md mb-8">
            Select a contact from the sidebar to start messaging or add a new friend to connect.
          </p>
          <div className="hidden md:block absolute bottom-8 text-xs text-muted-foreground/50">
            Press <kbd className="px-2 py-1 bg-muted rounded border mx-1">Cmd</kbd> + <kbd className="px-2 py-1 bg-muted rounded border mx-1">K</kbd> to search contacts
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar - hidden on mobile when chat is active */}
      <div className="hidden md:block w-80 lg:w-96 flex-shrink-0 border-r border-border h-full">
        <Sidebar />
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* Chat Header */}
        <div className="h-20 border-b border-border flex items-center justify-between px-6 bg-background/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <Avatar className="h-10 w-10 border border-border shadow-sm">
              <AvatarImage src={contact?.profileImageUrl || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {contact?.username?.[0]?.toUpperCase() || "?"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-bold text-lg leading-tight">
                {contact?.firstName ? `${contact.firstName} ${contact.lastName || ''}` : contact?.username || contact?.email}
              </h2>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                Online
              </p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground hover:text-foreground">
              <Phone className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground hover:text-foreground">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-muted/5 scroll-smooth">
          {isLoading ? (
            <div className="flex justify-center items-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {messages?.map((msg) => {
                const isMe = msg.senderId === user?.id;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "flex w-full",
                      isMe ? "justify-end" : "justify-start"
                    )}
                  >
                    <div className={cn(
                      "max-w-[80%] md:max-w-[70%] rounded-2xl px-5 py-3 shadow-sm text-sm md:text-base relative group",
                      isMe 
                        ? "bg-primary text-primary-foreground rounded-br-none" 
                        : "bg-card border border-border text-foreground rounded-bl-none"
                    )}>
                      {msg.content}
                      <span className={cn(
                        "text-[10px] absolute bottom-1 right-3 opacity-0 group-hover:opacity-70 transition-opacity",
                        isMe ? "text-primary-foreground" : "text-muted-foreground"
                      )}>
                        {msg.createdAt && format(new Date(msg.createdAt), "h:mm a")}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-background border-t border-border">
          <form 
            onSubmit={handleSend}
            className="flex items-end gap-2 max-w-4xl mx-auto bg-muted/30 p-2 rounded-3xl border border-border focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all"
          >
            <Button type="button" size="icon" variant="ghost" className="rounded-full h-10 w-10 text-muted-foreground hover:text-foreground shrink-0">
              <Paperclip className="h-5 w-5" />
            </Button>
            
            <Input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type your message..." 
              className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 px-2 py-3 h-auto max-h-32 min-h-[44px]"
            />
            
            <Button type="button" size="icon" variant="ghost" className="rounded-full h-10 w-10 text-muted-foreground hover:text-foreground shrink-0">
              <Smile className="h-5 w-5" />
            </Button>

            <Button 
              type="submit" 
              size="icon" 
              disabled={!inputValue.trim() || isSending}
              className={cn(
                "rounded-full h-10 w-10 shrink-0 transition-all duration-300",
                inputValue.trim() 
                  ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 translate-x-0 opacity-100" 
                  : "bg-muted text-muted-foreground translate-x-2 opacity-0 w-0 p-0 overflow-hidden"
              )}
            >
              <Send className="h-5 w-5" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
