import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { solanaService, WalletState } from "@/lib/solana";
import { useToast } from "@/hooks/use-toast";

export function WalletConnection() {
  const [walletState, setWalletState] = useState<WalletState>(solanaService.getState());
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = solanaService.subscribe(setWalletState);
    return unsubscribe;
  }, []);

  const handleConnect = async () => {
    try {
      await solanaService.connect();
      toast({
        title: "Wallet Connected",
        description: "Successfully connected to Solana wallet",
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Failed to connect to wallet",
        variant: "destructive",
      });
    }
  };

  const handleDisconnect = () => {
    solanaService.disconnect();
    toast({
      title: "Wallet Disconnected",
      description: "Wallet has been disconnected",
    });
  };

  const copyAddress = () => {
    if (walletState.address) {
      navigator.clipboard.writeText(walletState.address);
      toast({
        title: "Address Copied",
        description: "Wallet address copied to clipboard",
      });
    }
  };

  if (!walletState.connected) {
    return (
      <Button 
        onClick={handleConnect} 
        disabled={walletState.connecting}
        data-testid="button-connect-wallet"
      >
        {walletState.connecting ? "Connecting..." : "Connect Wallet"}
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2 bg-secondary px-3 py-2 rounded-lg">
      <div className="w-2 h-2 bg-green-500 rounded-full" data-testid="status-wallet-connected"></div>
      <span 
        className="text-sm font-medium cursor-pointer hover:opacity-80" 
        onClick={copyAddress}
        data-testid="text-wallet-address"
      >
        {walletState.address?.slice(0, 8)}...{walletState.address?.slice(-8)}
      </span>
      <button 
        onClick={copyAddress}
        className="text-muted-foreground hover:text-foreground"
        data-testid="button-copy-address"
      >
        <i className="fas fa-copy text-xs"></i>
      </button>
      <button 
        onClick={handleDisconnect}
        className="text-muted-foreground hover:text-foreground ml-2"
        data-testid="button-disconnect-wallet"
      >
        <i className="fas fa-sign-out-alt text-xs"></i>
      </button>
    </div>
  );
}
