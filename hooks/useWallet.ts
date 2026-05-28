import {
  useAccount,
  useConnect,
  useDisconnect,
  useBalance,
} from "wagmi";
import { injected } from "wagmi/connectors";

export function useWallet() {
  const { address, isConnected, isConnecting } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();

  const { data: balance } = useBalance({
    address,
  });

  function connectWallet() {
    connect({ connector: injected() });
  }

  function disconnectWallet() {
    disconnect();
  }

  function truncateAddress(addr: string) {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  }

  return {
    address,
    isConnected,
    isConnecting,
    balance,
    connectWallet,
    disconnectWallet,
    truncateAddress,
  };
}