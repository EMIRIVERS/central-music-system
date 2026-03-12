import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Outlet } from "react-router-dom";

export function AppLayout() {
  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-0 h-screen w-full opacity-[0.05] dark:opacity-[0.02] mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-transparent relative selection:bg-primary selection:text-primary-foreground">
          <AppSidebar />
          <div className="flex-1 flex flex-col min-w-0 relative z-0">
            <header className="h-12 flex items-center px-8 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-40">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors" />
              <span className="ml-auto text-[9px] font-mono text-muted-foreground/30 tracking-[0.3em]">
                SISTEMA INTERNO V1.0
              </span>
            </header>
            <main className="flex-1 overflow-auto relative z-0">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </>
  );
}
