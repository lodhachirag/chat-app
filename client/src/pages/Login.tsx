import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

export default function Login() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left Panel: Hero */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-zinc-900 text-white overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/50 via-purple-900/50 to-background opacity-60" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/30 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-0 w-80 h-80 bg-accent/20 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-8">
            <div className="h-8 w-8 rounded-lg bg-white/10 backdrop-blur flex items-center justify-center">
              <MessageSquare className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-wide">ChatApp</span>
          </div>
          
          <h1 className="text-5xl font-extrabold font-display leading-tight mb-6">
            Connect with friends <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
              effortlessly.
            </span>
          </h1>
          <p className="text-lg text-zinc-400 max-w-md">
            Simple, fast, and secure messaging for everyone. No AI gimmicks, just pure connection.
          </p>
        </div>

        <div className="relative z-10 text-sm text-zinc-500">
          © 2024 ChatApp Inc. All rights reserved.
        </div>
      </div>

      {/* Right Panel: Login */}
      <div className="flex flex-col items-center justify-center p-8 lg:p-24 relative">
        <div className="w-full max-w-sm space-y-8 text-center">
          <div className="lg:hidden flex justify-center mb-8">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <MessageSquare className="h-6 w-6" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Welcome back</h2>
            <p className="text-muted-foreground">Sign in to start messaging</p>
          </div>

          <div className="space-y-4 pt-4">
            <Button 
              onClick={handleLogin}
              size="lg"
              className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5"
            >
              Sign in with Replit
            </Button>
            
            <p className="text-xs text-muted-foreground px-8">
              By clicking continue, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
