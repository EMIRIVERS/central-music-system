import { Users, CalendarDays, Music, Wrench, LayoutDashboard, Settings, Building, Banknote, FileText, MonitorSmartphone, Package, LogOut } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import logo1640 from "@/assets/logo-1640.png";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const adminItems = [
  { title: "DASHBOARD", url: "/", icon: LayoutDashboard },
  { title: "MIEMBROS", url: "/miembros", icon: Users },
  { title: "ESPACIOS", url: "/espacios", icon: Building },
  { title: "RESERVAS", url: "/reservas", icon: CalendarDays },
  { title: "EVENTOS", url: "/eventos", icon: Music },
  { title: "EQUIPO", url: "/equipamiento", icon: Wrench },
  { title: "FINANZAS", url: "/finanzas", icon: Banknote },
  { title: "PEDIDOS", url: "/pedidos", icon: Package },
  { title: "VAULT", url: "/documentacion", icon: FileText },
  { title: "CONFIG", url: "/configuracion", icon: Settings },
];

const userItems = [
  { title: "MI PORTAL", url: "/user/dashboard", icon: LayoutDashboard },
  { title: "RESERVAR", url: "/user/reservas", icon: CalendarDays },
  { title: "PAGOS", url: "/user/pagos", icon: Banknote },
  { title: "PEDIDOS", url: "/user/pedidos", icon: Package },
  { title: "MIS DOCS", url: "/user/vault", icon: FileText },
  { title: "PERFIL", url: "/user/perfil", icon: Users },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { signOut } = useAuth();

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarContent className="py-8">
        {/* Brand */}
        <div className={`${collapsed ? "px-2 mb-12" : "px-6 mb-16"}`}>
          {!collapsed ? (
            <div>
              <img src={logo1640} alt="1640" className="h-12 w-auto dark:invert-0 invert" />
              <span className="text-[9px] font-mono text-muted-foreground tracking-[0.3em] mt-1 block">
                EST. 2025
              </span>
            </div>
          ) : (
            <img src={logo1640} alt="1640" className="h-6 w-auto mx-auto dark:invert-0 invert" />
          )}
        </div>

        <SidebarGroup>
          {!collapsed && (
            <div className="px-6 mb-4 mt-4">
              <span className="text-[10px] font-mono font-bold text-primary tracking-[0.4em] uppercase opacity-50">ADMIN</span>
            </div>
          )}
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0">
              {adminItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                      className="flex items-center gap-4 px-6 py-3 text-[11px] font-mono tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground border-l-2 border-transparent"
                      activeClassName="!text-accent !border-l-2 !border-accent"
                    >
                      <item.icon className="h-4 w-4 shrink-0" strokeWidth={1} />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-8">
          {!collapsed && (
            <div className="px-6 mb-4">
              <span className="text-[10px] font-mono font-bold text-primary tracking-[0.4em] uppercase opacity-50">ARTISTA</span>
            </div>
          )}
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0">
              {userItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className="flex items-center gap-4 px-6 py-3 text-[11px] font-mono tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground border-l-2 border-transparent"
                      activeClassName="!text-accent !border-l-2 !border-accent"
                    >
                      <item.icon className="h-4 w-4 shrink-0" strokeWidth={1} />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-8">
          {!collapsed && (
            <div className="px-6 mb-4">
              <span className="text-[10px] font-mono font-bold text-primary tracking-[0.4em] uppercase opacity-50">HARDWARE</span>
            </div>
          )}
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0">
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink
                    to="/kiosk-preview"
                    className="flex items-center gap-4 px-6 py-3 text-[11px] font-mono tracking-[0.2em] text-[#f7a746] transition-colors hover:text-[#f7a746]/80 border-l-2 border-transparent hover:border-[#f7a746]/50"
                  >
                    <MonitorSmartphone className="h-4 w-4 shrink-0" strokeWidth={1} />
                    {!collapsed && <span>STUDIO KIOSK UI</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto px-6">
          {!collapsed && (
            <div className="border-t border-border pt-6 mb-4">
              <p className="text-[9px] font-mono text-muted-foreground/40 tracking-[0.3em]">
                RESONANCIA CULTURAL ®
              </p>
              <p className="text-[9px] font-mono text-muted-foreground/20 mt-1 tracking-[0.2em]">
                CDMX 19.4326° N
              </p>
            </div>
          )}
          <div className={collapsed ? "flex flex-col items-center gap-2" : "flex items-center gap-2"}>
            <ThemeToggle />
            <button
              onClick={signOut}
              className={`flex items-center gap-4 ${collapsed ? "px-2 justify-center w-full py-3" : "px-0 py-3"} text-[11px] font-mono tracking-[0.2em] text-muted-foreground/50 hover:text-destructive transition-colors`}
            >
              <LogOut className="h-4 w-4 shrink-0" strokeWidth={1} />
              {!collapsed && <span>SALIR</span>}
            </button>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
