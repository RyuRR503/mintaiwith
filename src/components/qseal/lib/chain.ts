import {
  createPublicClient,
  createWalletClient,
  custom,
  defineChain,
  http,
  isAddress,
  parseAbi,
  parseEventLogs,
  type Address,
  type EIP1193Provider,
  type TransactionReceipt,
} from 'viem';
import { anvil, bsc, bscTestnet } from 'viem/chains';
import type { VaultOperation } from '../crypto';

export const chainId = Number(import.meta.env['VITE_QSEAL_CHAIN_ID'] ?? '97');
export const rpcUrl = import.meta.env['VITE_QSEAL_RPC_URL'] ?? 'https://bsc-testnet-rpc.publicnode.com';
export const factoryAddress = (import.meta.env['VITE_QSEAL_FACTORY_ADDRESS'] ?? '') as Address;
export const factoryConfigured = isAddress(factoryAddress) && factoryAddress !== '0x0000000000000000000000000000000000000000';

const customChain = defineChain({
  id: chainId,
  name: `QSEAL Chain ${chainId}`,
  nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
  rpcUrls: { default: { http: [rpcUrl] } },
});

export const targetChain = chainId === 97 ? bscTestnet : chainId === 56 ? bsc : chainId === 31337 ? anvil : customChain;
export const publicClient = createPublicClient({ chain: targetChain, transport: http(rpcUrl) });

export const factoryAbi = parseAbi([
  'function createVault(bytes32 publicKey) returns (address vault)',
  'function vaultsForKey(bytes32 publicKey) view returns (address[] vaults)',
  'event VaultCreated(bytes32 indexed publicKey, address indexed vault, address indexed creator)',
]);

export const assetAbi = parseAbi([
  'function balanceOf(address owner) view returns (uint256)',
  'function balanceOf(address owner, uint256 id) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function ownerOf(uint256 tokenId) view returns (address)',
]);

export const vaultAbi = parseAbi([
  'function nonce() view returns (uint256)',
  'function execute((uint8 kind,address asset,uint256 tokenId,uint256 amount,address recipient,address target,uint256 value,bytes data,uint256 nonce,uint256 deadline) operation, bytes signature)',
]);

function injectedProvider(): EIP1193Provider {
  const provider = (window as unknown as { ethereum?: EIP1193Provider }).ethereum;
  if (!provider) throw new Error('No injected EVM wallet found');
  return provider;
}

export async function browserWallet() {
  const provider = injectedProvider();
  const client = createWalletClient({ chain: targetChain, transport: custom(provider) });
  const [address] = await client.requestAddresses();
  if (!address) throw new Error('Wallet connection was not approved');
  try {
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: `0x${chainId.toString(16)}` }] });
  } catch (error) {
    const code = (error as { code?: number }).code;
    if (code !== 4902) throw error;
    await provider.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: `0x${chainId.toString(16)}`,
        chainName: targetChain.name,
        nativeCurrency: targetChain.nativeCurrency,
        rpcUrls: [rpcUrl],
      }],
    });
  }
  return { client, address };
}

export function vaultFromReceipt(receipt: TransactionReceipt): Address {
  const events = parseEventLogs({ abi: factoryAbi, logs: receipt.logs, eventName: 'VaultCreated' });
  const event = events[0];
  if (!event) throw new Error('VaultCreated event was not found');
  return event.args.vault;
}

export function contractOperation(operation: VaultOperation) {
  return {
    kind: operation.kind,
    asset: operation.asset,
    tokenId: operation.tokenId,
    amount: operation.amount,
    recipient: operation.recipient,
    target: operation.target,
    value: operation.value,
    data: operation.data,
    nonce: operation.nonce,
    deadline: operation.deadline,
  };
}
