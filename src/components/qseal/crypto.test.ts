import { describe, expect, it } from 'vitest';
import { zeroAddress } from 'viem';
import {
  OperationKind,
  createMnemonic,
  emptyOperation,
  identityFromMnemonic,
  isValidRecoveryPhrase,
  operationDigest,
  signatureByteLength,
  signOperation,
  verifyOperation,
} from './crypto';

const phrase = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon art';
const vault = '0x1000000000000000000000000000000000000001' as const;
const recipient = '0x2000000000000000000000000000000000000002' as const;

describe('QSEAL identity and operation authorization', () => {
  it('derives the same 32-byte public key from the same 24-word phrase', () => {
    const first = identityFromMnemonic(phrase);
    const second = identityFromMnemonic(phrase);
    expect(first.publicKey).toBe(second.publicKey);
    expect(first.publicKey).toHaveLength(66);
    expect(first.secretKey).toHaveLength(64);
  });

  it('generates valid 24-word recovery phrases', () => {
    const generated = createMnemonic();
    expect(generated.split(' ')).toHaveLength(24);
    expect(isValidRecoveryPhrase(generated)).toBe(true);
    expect(isValidRecoveryPhrase('not a recovery phrase')).toBe(false);
  });

  it('produces a 7856-byte signature that verifies and rejects tampering', () => {
    const identity = identityFromMnemonic(phrase);
    const operation = { ...emptyOperation(), vault, recipient, amount: 123n, deadline: 999999n };
    const signed = signOperation(identity, operation);
    expect(signatureByteLength(signed.signature)).toBe(7856);
    expect(verifyOperation(identity.publicKey, signed)).toBe(true);
    expect(verifyOperation(identity.publicKey, {
      ...signed,
      operation: { ...operation, amount: 124n },
    })).toBe(false);
  });

  const digestChanges: Array<[string, Partial<import('./crypto').VaultOperation>]> = [
    ['chain', { chainId: 56n }],
    ['vault', { vault: zeroAddress }],
    ['recipient', { recipient: zeroAddress }],
    ['nonce', { nonce: 1n }],
    ['deadline', { deadline: 1n }],
    ['asset', { asset: recipient, kind: OperationKind.ERC20 }],
  ];
  it.each(digestChanges)('binds the %s into the operation digest', (_field, change) => {
    const original = { ...emptyOperation(), vault, recipient, amount: 10n, deadline: 100n };
    expect(operationDigest({ ...original, ...change })).not.toBe(operationDigest(original));
  });
});
