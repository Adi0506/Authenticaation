import { useState, useEffect } from 'react';
import { solanaService } from '@/lib/solana';

interface WalletState {
  connected: boolean;
  address: string | null;
  connecting: boolean;
}

export function useSolanaWallet() {
  const [state, setState] = useState<WalletState>({
    connected: false,
    address: null,
    connecting: false,
  });

  useEffect(() => {
    // Subscribe to wallet state changes
    const unsubscribe = solanaService.subscribe((newState) => {
      setState(newState);
    });

    // Get initial state
    setState(solanaService.getState());

    return unsubscribe;
  }, []);

  const connect = async () => {
    try {
      const address = await solanaService.connect();
      return address;
    } catch (error) {
      throw error;
    }
  };

  const disconnect = async () => {
    await solanaService.disconnect();
  };

  const isInstalled = () => {
    return solanaService.isPhantomInstalled();
  };

  return {
    ...state,
    connect,
    disconnect,
    isInstalled,
    isConnected: state.connected,
    address: state.address,
    isConnecting: state.connecting,
  };
}