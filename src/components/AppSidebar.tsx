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
  { title: "DASHBOARD", url: "/", icon: LayoutDashboard },
  { title: "MIEMBROS", url: "/miembros", icon: Users },
  { title: "RESERVAS", url: "/reservas", icon: CalendarDays },
  { title: "EVENTOS", url: "/eventos", icon: Music },
  { title: "EQUIPO", url: "/equipamiento", icon: Wrench },
  { title: "CONFIG", url: "/configuracion", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarContent className="py-8">
        {/* Brand */}
        <div className={`${collapsed ? "px-2 mb-12" : "px-6 mb-16"}`}>
          {!collapsed ? (
            <div>
              <span className="text-[11px] font-mono text-muted-foreground tracking-[0.3em]">EST. 2025</span>
              <h1 className="text-4xl font-display font-bold tracking-tighter text-foreground -mt-1">
                1640
              </h1>
            </div>
          ) : (
            <h1 className="text-xl font-display font-bold text-foreground text-center tracking-tighter">16</h1>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0">
              {navItems.map((item) => (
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

        {!collapsed && (
          <div className="mt-auto px-6">
            <div className="border-t border-border pt-6">
              <p className="text-[9px] font-mono text-muted-foreground/40 tracking-[0.3em]">
                RESONANCIA CULTURAL ®
              </p>
              <p className="text-[9px] font-mono text-muted-foreground/20 mt-1 tracking-[0.2em]">
                CDMX 19.4326° N
              </p>
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
