// Real Solana wallet integration
// Will be fully integrated with @solana/wallet-adapter-react when packages are available

export interface WalletState {
  connected: boolean;
  address: string | null;
  connecting: boolean;
}

// Phantom wallet detection
interface PhantomWallet {
  isPhantom?: boolean;
  connect(opts?: { onlyIfTrusted?: boolean }): Promise<{ publicKey: { toString(): string } }>;
  disconnect(): Promise<void>;
  on(event: string, callback: (args: any) => void): void;
  off(event: string, callback: (args: any) => void): void;
  request(method: string, params?: any): Promise<any>;
}

declare global {
  interface Window {
    solana?: PhantomWallet;
  }
}

class SolanaWalletService {
  private state: WalletState = {
    connected: false,
    address: null,
    connecting: false,
  };

  private listeners: ((state: WalletState) => void)[] = [];
  private phantom: PhantomWallet | null = null;

  // Real Phantom wallet connection
  async connect(): Promise<string> {
    this.state.connecting = true;
    this.notifyListeners();

    try {
      // Check if Phantom is installed
      if (!window.solana || !window.solana.isPhantom) {
        throw new Error('Phantom wallet is not installed. Please install it from phantom.app');
      }

      this.phantom = window.solana;

      // Connect to wallet
      const response = await this.phantom.connect({ onlyIfTrusted: false });
      const address = response.publicKey.toString();

      this.state = {
        connected: true,
        address,
        connecting: false,
      };

      // Listen for wallet events
      this.phantom.on('accountChanged', this.handleAccountChanged.bind(this));
      this.phantom.on('disconnect', this.handleDisconnect.bind(this));

      this.notifyListeners();
      return address;
    } catch (error) {
      this.state.connecting = false;
      this.notifyListeners();
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.phantom) {
        await this.phantom.disconnect();
        this.phantom.off('accountChanged', this.handleAccountChanged.bind(this));
        this.phantom.off('disconnect', this.handleDisconnect.bind(this));
        this.phantom = null;
      }
    } catch (error) {
      console.error('Error disconnecting wallet:', error);
    }
    
    this.state = {
      connected: false,
      address: null,
      connecting: false,
    };
    this.notifyListeners();
  }

  getState(): WalletState {
    return { ...this.state };
  }

  subscribe(listener: (state: WalletState) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private handleAccountChanged(publicKey: { toString(): string } | null) {
    if (publicKey) {
      this.state.address = publicKey.toString();
    } else {
      this.state = {
        connected: false,
        address: null,
        connecting: false,
      };
    }
    this.notifyListeners();
  }

  private handleDisconnect() {
    this.state = {
      connected: false,
      address: null,
      connecting: false,
    };
    this.phantom = null;
    this.notifyListeners();
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.getState()));
  }

  // Check if Phantom wallet is available
  isPhantomInstalled(): boolean {
    return !!(window.solana && window.solana.isPhantom);
  }

  // Auto-connect if previously connected
  async tryAutoConnect(): Promise<boolean> {
    if (!this.isPhantomInstalled()) {
      return false;
    }

    try {
      const response = await window.solana!.connect({ onlyIfTrusted: true });
      this.phantom = window.solana!;
      
      this.state = {
        connected: true,
        address: response.publicKey.toString(),
        connecting: false,
      };

      this.phantom.on('accountChanged', this.handleAccountChanged.bind(this));
      this.phantom.on('disconnect', this.handleDisconnect.bind(this));
      
      this.notifyListeners();
      return true;
    } catch {
      return false;
    }
  }

  // Blockchain operations (these will be implemented with real Solana transactions)
  async issueCertificate(certificateData: any): Promise<string> {
    if (!this.state.connected) {
      throw new Error('Wallet not connected');
    }
    
    // TODO: Implement real Solana transaction for certificate issuance
    // This will use @solana/web3.js to create and send transactions
    await new Promise(resolve => setTimeout(resolve, 2000));
    return `solana_tx_${Math.random().toString(36).substr(2, 9)}`;
  }

  async verifyCertificate(hash: string): Promise<boolean> {
    // TODO: Implement real on-chain verification
    await new Promise(resolve => setTimeout(resolve, 1000));
    return Math.random() > 0.1;
  }

  async revokeCertificate(hash: string): Promise<string> {
    if (!this.state.connected) {
      throw new Error('Wallet not connected');
    }
    
    // TODO: Implement real Solana transaction for certificate revocation
    await new Promise(resolve => setTimeout(resolve, 1500));
    return `revoke_tx_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Initialize wallet service
const solanaWalletService = new SolanaWalletService();

// Try to auto-connect on page load
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    solanaWalletService.tryAutoConnect();
  });
}

export const solanaService = solanaWalletService;
export type { PhantomWallet };
