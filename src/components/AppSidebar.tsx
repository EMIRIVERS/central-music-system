import { Users, CalendarDays, Music, Wrench, LayoutDashboard, Settings } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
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

const navItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Miembros", url: "/miembros", icon: Users },
  { title: "Reservas", url: "/reservas", icon: CalendarDays },
  { title: "Eventos", url: "/eventos", icon: Music },
  { title: "Equipamiento", url: "/equipamiento", icon: Wrench },
  { title: "Configuración", url: "/configuracion", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent>
        {/* Brand */}
        <div className="p-6 pb-8">
          {!collapsed ? (
            <>
              <h1 className="font-display text-3xl font-bold tracking-tighter text-sidebar-foreground">
                1640
              </h1>
              <p className="text-[10px] text-sidebar-foreground/50 font-mono mt-1 tracking-[0.25em] uppercase">
                Casa Creativa
              </p>
            </>
          ) : (
            <h1 className="font-display text-lg font-bold text-sidebar-foreground text-center">
              16
            </h1>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-sm text-[13px] font-mono text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
                      activeClassName="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground font-bold"
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="uppercase tracking-wider">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Footer */}
        {!collapsed && (
          <div className="mt-auto p-6 pt-0">
            <div className="border-t border-sidebar-border pt-4">
              <p className="text-[9px] font-mono text-sidebar-foreground/30 tracking-[0.2em] uppercase">
                Resonancia Cultural ®
              </p>
              <p className="text-[9px] font-mono text-sidebar-foreground/20 mt-1">
                CDMX — 2025
              </p>
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
