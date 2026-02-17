import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useContacts, useAddContact, type Contact } from "@/hooks/use-chat";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { 
  LogOut, 
  Plus, 
  MessageSquare, 
  Settings, 
  Search,
  User as UserIcon 
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function Sidebar({ className }: { className?: string }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { data: contacts, isLoading } = useContacts();
  const { mutate: addContact, isPending: isAdding } = useAddContact();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [search, setSearch] = useState("");

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    addContact(identifier, {
      onSuccess: () => {
        setIsOpen(false);
        setIdentifier("");
        toast({ title: "Success", description: "Contact added successfully" });
      },
      onError: (err) => {
        toast({ 
          title: "Error", 
          description: err.message || "Failed to add contact", 
          variant: "destructive" 
        });
      },
    });
  };

  const filteredContacts = contacts?.filter(c => 
    c.username?.toLowerCase().includes(search.toLowerCase()) || 
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.firstName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={cn("flex flex-col h-full bg-card border-r border-border", className)}>
      {/* Header */}
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">ChatApp</h1>
          </div>
          
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="rounded-full hover:bg-primary/10 hover:text-primary">
                <Plus className="h-5 w-5" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Contact</DialogTitle>
                <DialogDescription>
                  Enter an email, username, or phone number to connect.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddContact} className="space-y-4 mt-4">
                <Input 
                  placeholder="Email, username, or phone..." 
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="rounded-xl"
                />
                <Button 
                  type="submit" 
                  className="w-full rounded-xl font-semibold" 
                  disabled={!identifier || isAdding}
                >
                  {isAdding ? "Adding..." : "Add Contact"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search contacts..." 
            className="pl-9 bg-muted/50 border-transparent focus:bg-background transition-all rounded-xl"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Contacts List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 p-3 animate-pulse">
                <div className="h-12 w-12 rounded-full bg-muted" />
                <div className="space-y-2">
                  <div className="h-4 w-24 bg-muted rounded" />
                  <div className="h-3 w-32 bg-muted rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredContacts?.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <UserIcon className="h-12 w-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No contacts found.</p>
            <Button variant="link" onClick={() => setIsOpen(true)}>Add someone?</Button>
          </div>
        ) : (
          filteredContacts?.map((contact) => (
            <Link key={contact.id} href={`/chat/${contact.id}`}>
              <div className={cn(
                "flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 group",
                location === `/chat/${contact.id}` 
                  ? "bg-primary/10 text-primary" 
                  : "hover:bg-muted/50 text-foreground"
              )}>
                <Avatar className="h-12 w-12 border-2 border-background group-hover:border-primary/20 transition-colors">
                  <AvatarImage src={contact.profileImageUrl || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary font-medium">
                    {contact.username?.[0]?.toUpperCase() || contact.email?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-semibold truncate">
                      {contact.firstName ? `${contact.firstName} ${contact.lastName || ''}` : contact.username || contact.email}
                    </h3>
                  </div>
                  <p className="text-xs text-muted-foreground truncate opacity-80 group-hover:opacity-100">
                    {contact.email}
                  </p>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* User Profile Footer */}
      <div className="p-4 border-t border-border bg-card/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 border border-border">
            <AvatarImage src={user?.profileImageUrl || undefined} />
            <AvatarFallback>{user?.username?.[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.username || "My Profile"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
          <div className="flex gap-1">
            <Link href="/profile">
              <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full hover:bg-primary/10 hover:text-primary">
                <Settings className="h-4 w-4" />
              </Button>
            </Link>
            <Button 
              size="icon" 
              variant="ghost" 
              className="h-8 w-8 rounded-full hover:bg-destructive/10 hover:text-destructive"
              onClick={() => logout()}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
