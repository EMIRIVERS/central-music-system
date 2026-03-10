import { Users, CalendarDays, Music, Wrench, LayoutDashboard, Settings } from "lucide-react";
import { NavLink } from "@/components/NavLink";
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
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarContent className="px-3 py-6">
        {/* Brand */}
        <div className={`${collapsed ? "px-1 mb-8" : "px-4 mb-10"}`}>
          {!collapsed ? (
            <div>
              <h1 className="text-2xl font-display font-bold tracking-tight text-sidebar-foreground">
                1640
              </h1>
              <p className="text-[11px] text-sidebar-foreground/40 mt-0.5 font-light tracking-wide">
                Casa Creativa
              </p>
            </div>
          ) : (
            <h1 className="text-base font-display font-bold text-sidebar-foreground text-center">
              16
            </h1>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-[13px] font-medium text-sidebar-foreground/50 transition-all duration-200 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                      activeClassName="!bg-sidebar-primary !text-sidebar-primary-foreground hover:!bg-sidebar-primary"
                    >
                      <item.icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Footer */}
        {!collapsed && (
          <div className="mt-auto px-4">
            <div className="border-t border-sidebar-border/50 pt-5">
              <p className="text-[10px] text-sidebar-foreground/25 font-light tracking-wide">
                Resonancia Cultural ®
              </p>
              <p className="text-[10px] text-sidebar-foreground/15 mt-0.5">
                CDMX — 2025
              </p>
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
