import { describe, expect, it } from 'vitest';
import { decryptRecoveryPhrase, encryptRecoveryPhrase } from './backup';

const phrase = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon art';

describe('QSEAL encrypted recovery backup', () => {
  it('round-trips a phrase with AES-GCM and rejects the wrong password', async () => {
    const encrypted = await encryptRecoveryPhrase(phrase, 'a-long-test-password');
    expect(encrypted).not.toContain(phrase);
    expect(encrypted).toContain('QSEAL_ENCRYPTED_BACKUP_V1');
    await expect(decryptRecoveryPhrase(encrypted, 'a-long-test-password')).resolves.toBe(phrase);
    await expect(decryptRecoveryPhrase(encrypted, 'wrong-test-password')).rejects.toThrow();
  });

  it('refuses a backup password shorter than 12 characters', async () => {
    await expect(encryptRecoveryPhrase(phrase, 'short')).rejects.toThrow('at least 12');
  });
});
