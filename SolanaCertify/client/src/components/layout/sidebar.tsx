import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const menuItems = [
  {
    id: "dashboard",
    path: "/dashboard",
    icon: "fas fa-chart-line",
    label: "Dashboard",
    roles: ["admin", "issuer", "verifier"],
  },
  {
    id: "certificates",
    path: "/certificates",
    icon: "fas fa-award",
    label: "Certificates",
    roles: ["admin", "issuer"],
    badge: 24,
  },
  {
    id: "issuer",
    path: "/issuer",
    icon: "fas fa-plus-circle",
    label: "Issue Certificates",
    roles: ["issuer"],
  },
  {
    id: "verify",
    path: "/verify",
    icon: "fas fa-shield-alt",
    label: "Verify",
    roles: ["admin", "issuer", "verifier"],
  },
  {
    id: "issuers",
    path: "/issuers",
    icon: "fas fa-users",
    label: "Issuers",
    roles: ["admin"],
    badge: 3,
    badgeType: "destructive",
  },
  {
    id: "settings",
    path: "/settings",
    icon: "fas fa-cog",
    label: "Settings",
    roles: ["admin", "issuer"],
  },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const [location] = useLocation();
  const { user, hasAnyRole } = useAuth();

  const visibleItems = menuItems.filter(item => 
    user && hasAnyRole(item.roles)
  );

  return (
    <aside className={cn("w-64 bg-card border-r border-border sidebar-transition", className)}>
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-certificate text-primary-foreground text-lg"></i>
          </div>
          <div>
            <h1 className="font-bold text-lg">SolanaCertify</h1>
            <p className="text-xs text-muted-foreground">Certificate Management</p>
          </div>
        </div>
      </div>
      
      <nav className="p-4 space-y-2">
        {visibleItems.map((item) => {
          const isActive = location === item.path;
          
          return (
            <Link key={item.id} href={item.path}>
              <div 
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors cursor-pointer",
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
                data-testid={`link-${item.id}`}
              >
                <i className={cn(item.icon, "w-5")}></i>
                <span>{item.label}</span>
                {item.badge && (
                  <span 
                    className={cn(
                      "ml-auto px-2 py-0.5 rounded text-xs",
                      item.badgeType === "destructive" 
                        ? "bg-destructive text-destructive-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                    data-testid={`badge-${item.id}`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
        
        <div className="pt-4 mt-4 border-t border-border">
          <Link href="/help">
            <div 
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
              data-testid="link-help"
            >
              <i className="fas fa-question-circle w-5"></i>
              <span>Help & Support</span>
            </div>
          </Link>
        </div>
      </nav>
    </aside>
  );
}
