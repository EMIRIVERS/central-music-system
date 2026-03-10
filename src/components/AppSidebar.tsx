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
  const location = useLocation();

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarContent>
        {/* Logo / Brand */}
        <div className="p-6 pb-4">
          {!collapsed ? (
            <h1 className="font-mono text-2xl font-bold tracking-tight text-foreground">
              1640
            </h1>
          ) : (
            <h1 className="font-mono text-lg font-bold text-foreground text-center">
              16
            </h1>
          )}
          {!collapsed && (
            <p className="text-xs text-muted-foreground font-mono mt-1 tracking-widest uppercase">
              Casa Creativa
            </p>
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
                      className="flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-sans text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      activeClassName="bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
