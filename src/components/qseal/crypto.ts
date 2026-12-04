import { generateMnemonic, mnemonicToSeedSync, validateMnemonic } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english.js';
import { sha512 } from '@noble/hashes/sha2.js';
import { slh_dsa_sha2_128s } from '@noble/post-quantum/slh-dsa.js';
import {
  encodeAbiParameters,
  hexToBytes,
  keccak256,
  toHex,
  zeroAddress,
  type Address,
  type Hex,
} from 'viem';

export const QSEAL_DOMAIN = 'QSEAL_OPERATION_V1' as const;
export const QSEAL_ALGORITHM = 'SLH-DSA-SHA2-128s' as const;

export const OperationKind = {
  Native: 0,
  ERC20: 1,
  ERC721: 2,
  ERC1155: 3,
  Call: 4,
} as const;
export type OperationKind = (typeof OperationKind)[keyof typeof OperationKind];

export type VaultOperation = {
  chainId: bigint;
  vault: Address;
  kind: OperationKind;
  asset: Address;
  tokenId: bigint;
  amount: bigint;
  recipient: Address;
  target: Address;
  value: bigint;
  data: Hex;
  nonce: bigint;
  deadline: bigint;
};

export type VaultIdentity = {
  mnemonic: string;
  publicKey: Hex;
  secretKey: Uint8Array;
};

export type SignedOperation = {
  operation: VaultOperation;
  digest: Hex;
  signature: Hex;
};

const seedLabel = new TextEncoder().encode('QSEAL SLH-DSA-SHA2-128s seed v1');

export function createMnemonic(): string {
  return generateMnemonic(wordlist, 256);
}

export function isValidRecoveryPhrase(mnemonic: string): boolean {
  return validateMnemonic(mnemonic.trim().toLowerCase().replace(/\s+/g, ' '), wordlist);
}

export function identityFromMnemonic(mnemonic: string): VaultIdentity {
  const normalized = mnemonic.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!validateMnemonic(normalized, wordlist)) throw new Error('Invalid recovery phrase');
  const bip39Seed = mnemonicToSeedSync(normalized);
  const material = new Uint8Array(seedLabel.length + bip39Seed.length);
  material.set(seedLabel);
  material.set(new Uint8Array(bip39Seed), seedLabel.length);
  const seed = sha512(material).slice(0, 48);
  bip39Seed.fill(0);
  const keys = slh_dsa_sha2_128s.keygen(seed);
  seed.fill(0);
  material.fill(0);
  return {
    mnemonic: normalized,
    publicKey: toHex(keys.publicKey),
    secretKey: keys.secretKey,
  };
}

export function emptyOperation(chainId = 97n): VaultOperation {
  return {
    chainId,
    vault: zeroAddress,
    kind: OperationKind.Native,
    asset: zeroAddress,
    tokenId: 0n,
    amount: 0n,
    recipient: zeroAddress,
    target: zeroAddress,
    value: 0n,
    data: '0x',
    nonce: 0n,
    deadline: 0n,
  };
}

export function encodeOperation(operation: VaultOperation): Hex {
  return encodeAbiParameters(
    [
      { type: 'bytes32' },
      { type: 'uint256' },
      { type: 'address' },
      { type: 'uint8' },
      { type: 'address' },
      { type: 'uint256' },
      { type: 'uint256' },
      { type: 'address' },
      { type: 'address' },
      { type: 'uint256' },
      { type: 'bytes32' },
      { type: 'uint256' },
      { type: 'uint256' },
    ],
    [
      `0x${toHex(QSEAL_DOMAIN, { size: 32 }).slice(2)}` as Hex,
      operation.chainId,
      operation.vault,
      operation.kind,
      operation.asset,
      operation.tokenId,
      operation.amount,
      operation.recipient,
      operation.target,
      operation.value,
      keccak256(operation.data),
      operation.nonce,
      operation.deadline,
    ],
  );
}

export function operationDigest(operation: VaultOperation): Hex {
  return keccak256(encodeOperation(operation));
}

export function signOperation(identity: VaultIdentity, operation: VaultOperation): SignedOperation {
  const digest = operationDigest(operation);
  const signature = slh_dsa_sha2_128s.sign(hexToBytes(digest), identity.secretKey, {
    extraEntropy: false,
  });
  return { operation, digest, signature: toHex(signature) };
}

export function verifyOperation(publicKey: Hex, signed: SignedOperation): boolean {
  try {
    if (operationDigest(signed.operation) !== signed.digest) return false;
    return slh_dsa_sha2_128s.verify(
      hexToBytes(signed.signature),
      hexToBytes(signed.digest),
      hexToBytes(publicKey),
    );
  } catch {
    return false;
  }
}

export function signatureByteLength(signature: Hex): number {
  return hexToBytes(signature).length;
}
