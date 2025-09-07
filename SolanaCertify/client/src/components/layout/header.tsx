import { Button } from "@/components/ui/button";
import { WalletConnection } from "@/components/wallet/wallet-connection";
import { useAuth } from "@/hooks/use-auth";

interface HeaderProps {
  title: string;
  description?: string;
  onMenuToggle?: () => void;
}

export function Header({ title, description, onMenuToggle }: HeaderProps) {
  const { user, logout } = useAuth();

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            className="lg:hidden p-2 rounded-lg hover:bg-accent"
            onClick={onMenuToggle}
            data-testid="button-menu-toggle"
          >
            <i className="fas fa-bars"></i>
          </button>
          <div>
            <h2 className="text-xl font-semibold" data-testid="text-page-title">{title}</h2>
            {description && (
              <p className="text-sm text-muted-foreground" data-testid="text-page-description">
                {description}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <WalletConnection />
          
          <button 
            className="p-2 rounded-lg hover:bg-accent relative"
            data-testid="button-notifications"
          >
            <i className="fas fa-bell"></i>
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full text-xs"></span>
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span 
                className="text-sm font-medium text-primary-foreground" 
                data-testid="text-user-initials"
              >
                {user ? getUserInitials(user.username) : "U"}
              </span>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium" data-testid="text-user-name">
                {user?.username || "Unknown User"}
              </p>
              <p className="text-xs text-muted-foreground capitalize" data-testid="text-user-role">
                {user?.role || "User"}
              </p>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={logout}
              data-testid="button-logout"
            >
              <i className="fas fa-sign-out-alt"></i>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
