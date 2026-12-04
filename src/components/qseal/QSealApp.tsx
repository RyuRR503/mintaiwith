import { Button } from '@/components/ui/button';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  Clipboard,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Languages,
  LockKeyhole,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from 'lucide-react';
import {
  OperationKind,
  createMnemonic,
  emptyOperation,
  identityFromMnemonic,
  signOperation,
  verifyOperation,
  type SignedOperation,
  type VaultIdentity,
  type VaultOperation,
} from './crypto';
import { formatEther, formatUnits, isAddress, parseEther, parseUnits, zeroAddress, type Address } from 'viem';
import {
  assetAbi,
  browserWallet,
  chainId,
  contractOperation,
  factoryAbi,
  factoryAddress,
  factoryConfigured,
  publicClient,
  targetChain,
  vaultAbi,
  vaultFromReceipt,
} from './lib/chain';
import { SealMark } from './components/SealMark';
import { downloadText, encryptRecoveryPhrase } from './lib/backup';

const text = {
  en: {
    navHow: 'How it works', navVault: 'Vault', navSecurity: 'Security', testnet: 'TESTNET PROTOTYPE',
    eyebrow: 'POST-QUANTUM ASSET VAULT · BNB CHAIN',
    heroA: 'Your assets.', heroB: 'Sealed for', heroC: "what's next.",
    heroBody: 'A non-custodial vault for BNB, tokens and NFTs. Every release is authorized by an SLH-DSA signature—not by a platform owner.',
    create: 'Create your vault', explore: 'See how it works', independent: 'Independent key', independentSub: '32-byte SLH-DSA public key',
    relay: 'Anyone can relay', relaySub: 'Gas paid by any ordinary wallet', sealed: 'SEALED BY SLH-DSA', sealedSub: 'No owner withdrawal. No hidden recovery key.',
    scroll: 'ENTER THE VAULT', howLabel: 'THE AUTHORIZATION MODEL', howTitle: 'One signature. One exact operation.',
    howBody: 'QSEAL binds every authorization to the vault, asset, recipient, amount, chain and expiry. A relayer can submit it, but cannot rewrite it.',
    step1: 'Create your key', step1Body: 'A 24-word recovery phrase generates your SLH-DSA identity in this browser.',
    step2: 'Seal your assets', step2Body: 'BNB, compatible tokens and NFTs sit in an independent vault contract.',
    step3: 'Authorize the release', step3Body: 'Sign one precise operation. Any wallet may pay Gas and relay it.',
    vaultLabel: 'LOCAL SECURITY LAB', vaultTitle: 'Create. Sign. Verify.', vaultBody: 'This prototype generates real FIPS 205 keys and signatures. It does not invent balances or chain transactions.',
    createTab: 'Create identity', restoreTab: 'Restore identity', phraseLabel: 'Recovery phrase', phrasePlaceholder: 'Enter your 24-word recovery phrase',
    restore: 'Restore my identity', generating: 'Generate recovery phrase', phraseWarning: 'Anyone with these words can authorize vault operations. Write them down offline.',
    reveal: 'Reveal phrase', hide: 'Hide phrase', password: 'Backup password (12+ characters)', download: 'Download encrypted backup',
    saved: 'I have stored my recovery phrase offline', continue: 'Continue to authorization', publicKey: 'SLH-DSA PUBLIC KEY', localMode: 'Local signing · no chain transaction sent',
    connect: 'Connect relay wallet', deployVault: 'Create vault on-chain', notConfigured: 'Factory not configured. Local signing remains available.', deployed: 'Vault created and selected.', submitted: 'Transaction confirmed on-chain.', balance: 'Vault BNB balance', viewTx: 'View transaction',
    reset: 'Start over', asset: 'Asset', recipient: 'Recipient address', amount: 'Amount', tokenAddress: 'Token / NFT contract', tokenId: 'Token ID', nonce: 'Vault nonce', expiry: 'Valid for (minutes)', vaultAddress: 'Vault address (zero address = local test only)',
    sign: 'Sign authorization', signing: 'Signing…', verified: 'Signature verified locally', digest: 'OPERATION DIGEST', signature: 'SIGNATURE', copy: 'Copy signed authorization', copied: 'Copied',
    noIdentity: 'Create or restore an identity to begin signing.', invalid: 'Enter a valid recipient, contract address and amount.',
    securityLabel: 'READ THE BOUNDARY', securityTitle: 'Quantum-resistant authorization. Not a quantum-proof chain.',
    securityBody: 'QSEAL protects the vault’s authorization layer. It does not make BNB Chain, your ordinary wallet, external marketplaces or assets outside the vault quantum-resistant.',
    audit: 'UNAUDITED · TESTNET ONLY', auditBody: 'The verifier and vault require independent cryptographic and smart-contract review before real funds.',
    keyRisk: 'YOUR PHRASE IS THE ROOT KEY', keyRiskBody: 'Lost phrases cannot be recovered by QSEAL. Leaked phrases cannot be made safe again; move assets to a new vault.',
    callRisk: 'SIGNED CALLS ARE POWERFUL', callRiskBody: 'Marketplace sales and approvals require exact protocol calldata. Never sign a payload you do not understand.',
    footer: 'Independent post-quantum vault research.', status: 'NO REAL FUNDS · NO AUDIT CLAIM',
  },
  zh: {
    navHow: '运作方式', navVault: '金库', navSecurity: '安全边界', testnet: '测试网原型',
    eyebrow: '抗量子资产金库 · BNB CHAIN',
    heroA: '你的资产。', heroB: '为未来，', heroC: '严密封存。',
    heroBody: '保护 BNB、代币与 NFT 的非托管金库。每一次资产释放都由 SLH-DSA 签名授权，而不是由平台控制。',
    create: '创建你的金库', explore: '了解运作方式', independent: '独立密钥', independentSub: '32 字节 SLH-DSA 公钥',
    relay: '任何人都能代发', relaySub: '任意普通钱包均可支付 Gas', sealed: '由 SLH-DSA 封存', sealedSub: '无平台提款权限，无隐藏恢复密钥。',
    scroll: '进入金库', howLabel: '授权模型', howTitle: '一个签名，只授权一个精确操作。',
    howBody: 'QSEAL 将每次授权绑定到金库、资产、收款地址、数量、所在链与有效期限。代发者可以提交，但不能改写。',
    step1: '创建你的密钥', step1Body: '24 词恢复短语在此浏览器中生成你的 SLH-DSA 身份。',
    step2: '封存你的资产', step2Body: 'BNB、兼容代币和 NFT 由独立的金库合约持有。',
    step3: '授权资产释放', step3Body: '签署一个精确操作，任意钱包都可支付 Gas 并代发。',
    vaultLabel: '本地安全实验室', vaultTitle: '创建、签名、验证。', vaultBody: '此原型会生成真实的 FIPS 205 密钥与签名，不伪造余额或链上交易。',
    createTab: '创建身份', restoreTab: '恢复身份', phraseLabel: '恢复短语', phrasePlaceholder: '输入你的 24 词恢复短语',
    restore: '恢复我的身份', generating: '生成恢复短语', phraseWarning: '任何获得这些词的人都能授权金库操作，请离线抄写并妥善保存。',
    reveal: '显示短语', hide: '隐藏短语', password: '备份密码（至少 12 位）', download: '下载加密备份',
    saved: '我已将恢复短语离线保存', continue: '继续设置授权', publicKey: 'SLH-DSA 公钥', localMode: '本地签名 · 未发送链上交易',
    connect: '连接代发钱包', deployVault: '在链上创建金库', notConfigured: '尚未配置工厂地址，目前可使用本地签名。', deployed: '金库已创建并选中。', submitted: '交易已在链上确认。', balance: '金库 BNB 余额', viewTx: '查看交易',
    reset: '重新开始', asset: '资产', recipient: '收款地址', amount: '数量', tokenAddress: '代币 / NFT 合约', tokenId: 'Token ID', nonce: '金库 Nonce', expiry: '有效时间（分钟）', vaultAddress: '金库地址（零地址仅供本地测试）',
    sign: '签署授权', signing: '正在签名…', verified: '签名已通过本地验证', digest: '操作摘要', signature: '签名', copy: '复制已签名授权', copied: '已复制',
    noIdentity: '请先创建或恢复身份，再开始签名。', invalid: '请输入有效的收款地址、合约地址和数量。',
    securityLabel: '看清安全边界', securityTitle: '抗量子的是授权层，不是整条区块链。',
    securityBody: 'QSEAL 保护金库的授权层，但不会让 BNB Chain、普通钱包、外部交易市场或金库外的资产自动具备抗量子能力。',
    audit: '未经审计 · 仅限测试网', auditBody: '验证器与金库在保管真实资产前，必须经过独立的密码学和智能合约审计。',
    keyRisk: '恢复短语就是根密钥', keyRiskBody: '丢失后 QSEAL 无法找回；泄露后无法重新变安全，必须将资产转移到新金库。',
    callRisk: '签名调用拥有完整权限', callRiskBody: '市场出售与授权需要精确的协议调用数据，不要签署你无法理解的 payload。',
    footer: '独立抗量子金库研究项目。', status: '请勿使用真实资金 · 不代表已通过审计',
  },
} as const;

type Language = keyof typeof text;
type Copy = { [Key in keyof (typeof text)['en']]: string };

function short(value: string, start = 12, end = 8): string {
  return value.length > start + end + 3 ? `${value.slice(0, start)}…${value.slice(-end)}` : value;
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const t: Copy = text[language];
  const [identity, setIdentity] = useState<VaultIdentity | null>(null);
  const [mode, setMode] = useState<'create' | 'restore'>('create');
  const [restorePhrase, setRestorePhrase] = useState('');
  const [showPhrase, setShowPhrase] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [backupChecked, setBackupChecked] = useState(false);
  const [password, setPassword] = useState('');
  const [backupMessage, setBackupMessage] = useState('');
  const [assetKind, setAssetKind] = useState<OperationKind>(OperationKind.Native);
  const [recipient, setRecipient] = useState('0x2000000000000000000000000000000000000002');
  const [asset, setAsset] = useState('');
  const [amount, setAmount] = useState('0.01');
  const [tokenId, setTokenId] = useState('1');
  const [vaultAddress, setVaultAddress] = useState<string>(zeroAddress);
  const [nonce, setNonce] = useState('0');
  const [expiry, setExpiry] = useState('15');
  const [signed, setSigned] = useState<SignedOperation | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [walletAddress, setWalletAddress] = useState<Address | null>(null);
  const [chainNotice, setChainNotice] = useState('');
  const [chainBusy, setChainBusy] = useState(false);
  const [vaultBalance, setVaultBalance] = useState<bigint | null>(null);
  const [assetHoldings, setAssetHoldings] = useState('');
  const [txHash, setTxHash] = useState<`0x${string}` | null>(null);
  const verified = useMemo(() => identity && signed ? verifyOperation(identity.publicKey, signed) : false, [identity, signed]);

  useEffect(() => {
    if (!identity || !confirmed || !factoryConfigured) return;
    let active = true;
    publicClient.readContract({
      address: factoryAddress,
      abi: factoryAbi,
      functionName: 'vaultsForKey',
      args: [identity.publicKey],
    }).then((vaults) => {
      if (active && vaults[0]) setVaultAddress(vaults[0]);
    }).catch(() => {
      if (active) setChainNotice(t.notConfigured);
    });
    return () => { active = false; };
  }, [identity, confirmed, t.notConfigured]);

  useEffect(() => {
    if (!isAddress(vaultAddress) || vaultAddress === zeroAddress || !confirmed) {
      setVaultBalance(null);
      return;
    }
    let active = true;
    Promise.all([
      publicClient.getBalance({ address: vaultAddress as Address }),
      publicClient.readContract({ address: vaultAddress as Address, abi: vaultAbi, functionName: 'nonce' }),
    ]).then(([balance, currentNonce]) => {
      if (!active) return;
      setVaultBalance(balance);
      setNonce(currentNonce.toString());
    }).catch(() => {
      if (active) setChainNotice(language === 'en' ? 'Could not read this vault from the configured chain.' : '无法从当前配置的链读取此金库。');
    });
    return () => { active = false; };
  }, [vaultAddress, confirmed, txHash, language]);

  useEffect(() => {
    setAssetHoldings('');
    if (!confirmed || assetKind === OperationKind.Native || !isAddress(asset) || !isAddress(vaultAddress) || vaultAddress === zeroAddress) return;
    let active = true;
    const vault = vaultAddress as Address;
    const contract = asset as Address;
    const notHeld = language === 'en' ? 'Asset not held by this vault, or the token ID does not exist.' : '此金库未持有该资产，或对应 Token ID 不存在。';
    const update = (value: string) => { if (active) setAssetHoldings(value); };
    if (assetKind === OperationKind.ERC20) {
      Promise.all([
        publicClient.readContract({ address: contract, abi: assetAbi, functionName: 'balanceOf', args: [vault] }),
        publicClient.readContract({ address: contract, abi: assetAbi, functionName: 'decimals' }),
      ]).then(([balance, decimals]) => update(`${language === 'en' ? 'Vault token balance' : '金库代币余额'}: ${formatUnits(balance, decimals)}`))
        .catch(() => update(notHeld));
    } else if (assetKind === OperationKind.ERC721) {
      publicClient.readContract({ address: contract, abi: assetAbi, functionName: 'ownerOf', args: [BigInt(tokenId || '0')] })
        .then((owner) => update(owner.toLowerCase() === vault.toLowerCase()
          ? (language === 'en' ? `Vault holds NFT #${tokenId}` : `金库持有 NFT #${tokenId}`)
          : notHeld))
        .catch(() => update(notHeld));
    } else if (assetKind === OperationKind.ERC1155) {
      publicClient.readContract({ address: contract, abi: assetAbi, functionName: 'balanceOf', args: [vault, BigInt(tokenId || '0')] })
        .then((balance) => update(`${language === 'en' ? `Vault NFT #${tokenId} balance` : `金库 NFT #${tokenId} 数量`}: ${balance.toString()}`))
        .catch(() => update(notHeld));
    }
    return () => { active = false; };
  }, [assetKind, asset, tokenId, vaultAddress, confirmed, txHash, language]);

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function createIdentity() {
    setError('');
    setIdentity(identityFromMnemonic(createMnemonic()));
    setConfirmed(false);
    setBackupChecked(false);
    setSigned(null);
    setMode('create');
  }

  function restoreIdentity() {
    try {
      setError('');
      setIdentity(identityFromMnemonic(restorePhrase));
      setConfirmed(true);
      setSigned(null);
    } catch {
      setError(language === 'en' ? 'Invalid recovery phrase.' : '恢复短语无效。');
    }
  }

  function resetIdentity() {
    identity?.secretKey.fill(0);
    setIdentity(null);
    setRestorePhrase('');
    setConfirmed(false);
    setBackupChecked(false);
    setSigned(null);
    setPassword('');
    setShowPhrase(false);
  }

  async function makeBackup() {
    if (!identity) return;
    try {
      const payload = await encryptRecoveryPhrase(identity.mnemonic, password);
      downloadText('qseal-encrypted-backup.json', payload);
      setBackupMessage(language === 'en' ? 'Encrypted backup downloaded.' : '加密备份已下载。');
    } catch (cause) {
      setBackupMessage(cause instanceof Error ? cause.message : 'Backup failed');
    }
  }

  function buildOperation(): VaultOperation {
    const chainId = BigInt(import.meta.env['VITE_QSEAL_CHAIN_ID'] ?? '97');
    const base = emptyOperation(chainId);
    const deadline = BigInt(Math.floor(Date.now() / 1000) + Number(expiry) * 60);
    const isNft = assetKind === OperationKind.ERC721;
    const parsedAmount = assetKind === OperationKind.Native ? parseEther(amount || '0') : parseUnits(amount || '0', 18);
    return {
      ...base,
      vault: vaultAddress as `0x${string}`,
      kind: assetKind,
      asset: assetKind === OperationKind.Native ? zeroAddress : asset as `0x${string}`,
      tokenId: isNft || assetKind === OperationKind.ERC1155 ? BigInt(tokenId || '0') : 0n,
      amount: isNft ? 0n : parsedAmount,
      recipient: recipient as `0x${string}`,
      nonce: BigInt(nonce || '0'),
      deadline,
    };
  }

  async function authorize() {
    if (!identity) return;
    setError('');
    setSigned(null);
    setTxHash(null);
    try {
      if (!isAddress(recipient) || !isAddress(vaultAddress) || (assetKind !== OperationKind.Native && !isAddress(asset))) {
        throw new Error(t.invalid);
      }
      const operation = buildOperation();
      if (operation.amount <= 0n && operation.kind !== OperationKind.ERC721) throw new Error(t.invalid);
      await new Promise((resolve) => setTimeout(resolve, 30));
      setSigned(signOperation(identity, operation));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t.invalid);
    }
  }

  async function connectRelay() {
    setChainBusy(true);
    setChainNotice('');
    try {
      const { address } = await browserWallet();
      setWalletAddress(address);
    } catch (cause) {
      setChainNotice(cause instanceof Error ? cause.message : 'Wallet connection failed');
    } finally {
      setChainBusy(false);
    }
  }

  async function createOnChainVault() {
    if (!identity || !factoryConfigured) return;
    setChainBusy(true);
    setChainNotice('');
    try {
      const { client, address } = await browserWallet();
      setWalletAddress(address);
      const hash = await client.writeContract({
        account: address,
        chain: targetChain,
        address: factoryAddress,
        abi: factoryAbi,
        functionName: 'createVault',
        args: [identity.publicKey],
      });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      const created = vaultFromReceipt(receipt);
      setVaultAddress(created);
      setTxHash(hash);
      setChainNotice(t.deployed);
    } catch (cause) {
      setChainNotice(cause instanceof Error ? cause.message : 'Vault creation failed');
    } finally {
      setChainBusy(false);
    }
  }

  async function submitAuthorization() {
    if (!identity || !signed || !verified || !factoryConfigured) return;
    if (signed.operation.vault === zeroAddress || signed.operation.chainId !== BigInt(chainId)) {
      setChainNotice(language === 'en' ? 'Sign again with a real vault on the configured chain.' : '请使用当前链上的真实金库地址重新签名。');
      return;
    }
    setChainBusy(true);
    setChainNotice('');
    try {
      const { client, address } = await browserWallet();
      setWalletAddress(address);
      const hash = await client.writeContract({
        account: address,
        chain: targetChain,
        address: signed.operation.vault,
        abi: vaultAbi,
        functionName: 'execute',
        args: [contractOperation(signed.operation), signed.signature],
      });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== 'success') throw new Error('Transaction reverted');
      setTxHash(hash);
      setChainNotice(t.submitted);
    } catch (cause) {
      setChainNotice(cause instanceof Error ? cause.message : 'Transaction failed');
    } finally {
      setChainBusy(false);
    }
  }

  async function copyAuthorization() {
    if (!signed) return;
    const serializable = JSON.stringify(signed, (_key, value) => typeof value === 'bigint' ? value.toString() : value, 2);
    await navigator.clipboard.writeText(serializable);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  useEffect(() => {
    setSigned(null);
  }, [assetKind, asset, recipient, amount, tokenId, vaultAddress, nonce, expiry]);

  const needsBackup = mode === 'create' && identity && !confirmed;

  return (
    <div className="qseal-app site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="QSEAL home"><SealMark /><span>QSEAL</span><small>QUANTUM SEAL</small></a>
        <nav aria-label="Primary navigation">
          <a href="#how">{t.navHow}</a><a href="#vault">{t.navVault}</a><a href="#security">{t.navSecurity}</a>
        </nav>
        <div className="header-actions"><span className="testnet-dot">{t.testnet}</span><Button variant="ghost" className="icon-button" onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')} aria-label="Switch language"><Languages size={17} /><span>{language === 'en' ? '中文' : 'EN'}</span></Button></div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span />{t.eyebrow}</p>
            <h1><span>{t.heroA}</span><span>{t.heroB}</span><em>{t.heroC}</em></h1>
            <p className="hero-body">{t.heroBody}</p>
            <div className="hero-buttons"><Button variant="ghost" className="primary-button" onClick={() => scrollTo('vault')}>{t.create}<ArrowRight size={18} /></Button><a className="text-link" href="#how">{t.explore}<ArrowDown size={16} /></a></div>
            <div className="hero-facts"><div><KeyRound /><strong>{t.independent}</strong><span>{t.independentSub}</span></div><div><WalletCards /><strong>{t.relay}</strong><span>{t.relaySub}</span></div></div>
          </div>
          <div className="vault-visual" aria-label="QSEAL sealed vault illustration">
            <div className="visual-grid" /><div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="seal-core"><SealMark size={84} /><span>{t.sealed}</span><small>0x00 / 0x00 / FIPS 205</small></div>
            <div className="visual-index">Q—01<br />SHA2—128S</div>
            <div className="visual-caption"><LockKeyhole size={18} /><div><strong>{t.sealed}</strong><span>{t.sealedSub}</span></div></div>
          </div>
          <a href="#how" className="scroll-cue">{t.scroll}<ArrowDown size={14} /></a>
        </section>

        <section id="how" className="how-section">
          <div className="section-heading"><p className="eyebrow"><span />{t.howLabel}</p><h2>{t.howTitle}</h2><p>{t.howBody}</p></div>
          <div className="steps">
            {[['01', t.step1, t.step1Body], ['02', t.step2, t.step2Body], ['03', t.step3, t.step3Body]].map(([number, title, body]) => <article key={number}><span>{number}</span><div className="step-icon">{number === '01' ? <KeyRound /> : number === '02' ? <LockKeyhole /> : <ShieldCheck />}</div><h3>{title}</h3><p>{body}</p></article>)}
          </div>
        </section>

        <section id="vault" className="vault-section">
          <div className="section-heading light"><p className="eyebrow"><span />{t.vaultLabel}</p><h2>{t.vaultTitle}</h2><p>{t.vaultBody}</p></div>
          <div className="workspace">
            <div className="workspace-top"><div className="segmented"><Button variant="ghost" className={mode === 'create' ? 'active' : ''} onClick={() => { setMode('create'); if (!confirmed) setIdentity(null); }}>{t.createTab}</Button><Button variant="ghost" className={mode === 'restore' ? 'active' : ''} onClick={() => setMode('restore')}>{t.restoreTab}</Button></div>{identity && <Button variant="ghost" className="reset-button" onClick={resetIdentity}><RotateCcw size={15} />{t.reset}</Button>}</div>
            {!identity && mode === 'create' && <div className="empty-workspace"><div className="empty-symbol"><Sparkles /></div><h3>{t.step1}</h3><p>{t.step1Body}</p><Button variant="ghost" className="primary-button" onClick={createIdentity}>{t.generating}<ArrowRight size={17} /></Button></div>}
            {mode === 'restore' && !confirmed && <div className="restore-panel"><label>{t.phraseLabel}<textarea value={restorePhrase} onChange={(event) => setRestorePhrase(event.target.value)} placeholder={t.phrasePlaceholder} rows={4} autoCapitalize="none" autoCorrect="off" spellCheck={false} /></label>{error && <p className="error-message">{error}</p>}<Button variant="ghost" className="primary-button" onClick={restoreIdentity}>{t.restore}<ArrowRight size={17} /></Button></div>}

            {identity && <div className="identity-panel">
              <div className="key-row"><span>{t.publicKey}</span><code title={identity.publicKey}>{short(identity.publicKey, 22, 18)}</code><span className="local-badge">{factoryConfigured ? `${t.testnet} · CHAIN ${chainId}` : t.localMode}</span></div>
              {needsBackup ? <div className="backup-panel">
                <div className="backup-heading"><div><h3>{t.phraseLabel}</h3><p>{t.phraseWarning}</p></div><Button variant="ghost" className="icon-button" onClick={() => setShowPhrase(!showPhrase)}>{showPhrase ? <EyeOff size={17} /> : <Eye size={17} />}{showPhrase ? t.hide : t.reveal}</Button></div>
                <div className={`mnemonic-grid ${showPhrase ? '' : 'concealed'}`}>{identity.mnemonic.split(' ').map((word, index) => <div key={`${index}-${word}`}><span>{String(index + 1).padStart(2, '0')}</span><strong>{showPhrase ? word : '••••••'}</strong></div>)}</div>
                <div className="backup-actions"><label>{t.password}<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label><Button variant="ghost" className="secondary-button" onClick={makeBackup}><Download size={16} />{t.download}</Button></div>{backupMessage && <p className="backup-message">{backupMessage}</p>}
                <label className="confirmation"><input type="checkbox" checked={backupChecked} onChange={(event) => setBackupChecked(event.target.checked)} /><span>{t.saved}</span></label><Button variant="ghost" className="primary-button" disabled={!backupChecked} onClick={() => setConfirmed(true)}>{t.continue}<ArrowRight size={17} /></Button>
              </div> : <div className="authorization-panel">
                <div className="chain-toolbar"><Button variant="ghost" className="secondary-button" disabled={chainBusy} onClick={connectRelay}><WalletCards size={16} />{walletAddress ? short(walletAddress) : t.connect}</Button><Button variant="ghost" className="secondary-button" disabled={!factoryConfigured || chainBusy} onClick={createOnChainVault}><LockKeyhole size={16} />{t.deployVault}</Button>{vaultBalance !== null && <span className="vault-balance">{t.balance}<strong>{formatEther(vaultBalance)} BNB</strong></span>}</div>
                {!factoryConfigured && <p className="chain-notice">{t.notConfigured}</p>}
                {chainNotice && <p className="chain-notice">{chainNotice}</p>}
                {assetHoldings && <p className="asset-holdings">{assetHoldings}</p>}
                {txHash && <a className="transaction-link" href={chainId === 97 ? `https://testnet.bscscan.com/tx/${txHash}` : undefined} target="_blank" rel="noreferrer">{t.viewTx}: {short(txHash, 18, 12)} <ArrowRight size={13} /></a>}
                <div className="form-grid">
                  <label>{t.asset}<select value={assetKind} onChange={(event) => { setAssetKind(Number(event.target.value) as OperationKind); setSigned(null); }}><option value={OperationKind.Native}>BNB</option><option value={OperationKind.ERC20}>ERC-20 / ANTB</option><option value={OperationKind.ERC721}>ERC-721 NFT</option><option value={OperationKind.ERC1155}>ERC-1155 NFT</option></select></label>
                  <label>{t.vaultAddress}<input value={vaultAddress} onChange={(event) => setVaultAddress(event.target.value)} spellCheck={false} /></label>
                  {assetKind !== OperationKind.Native && <label className="wide-field">{t.tokenAddress}<input value={asset} onChange={(event) => setAsset(event.target.value)} placeholder="0x…" spellCheck={false} /></label>}
                  <label>{t.recipient}<input value={recipient} onChange={(event) => setRecipient(event.target.value)} spellCheck={false} /></label>
                  {(assetKind === OperationKind.ERC721 || assetKind === OperationKind.ERC1155) && <label>{t.tokenId}<input value={tokenId} onChange={(event) => setTokenId(event.target.value)} inputMode="numeric" /></label>}
                  {assetKind !== OperationKind.ERC721 && <label>{t.amount}<input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" /></label>}
                  <label>{t.nonce}<input value={nonce} onChange={(event) => setNonce(event.target.value)} inputMode="numeric" /></label><label>{t.expiry}<input value={expiry} onChange={(event) => setExpiry(event.target.value)} inputMode="numeric" /></label>
                </div>
                {error && <p className="error-message">{error}</p>}<Button variant="ghost" className="primary-button sign-button" onClick={authorize}>{t.sign}<KeyRound size={17} /></Button>
                {signed && <div className="signature-result"><div className="verified-line"><span className={verified ? 'verified-icon' : 'invalid-icon'}>{verified ? <Check size={17} /> : '!'}</span><strong>{verified ? t.verified : t.invalid}</strong></div><dl><div><dt>{t.digest}</dt><dd>{signed.digest}</dd></div><div><dt>{t.signature}</dt><dd>{short(signed.signature, 34, 28)} · 7,856 bytes</dd></div></dl><div className="signature-actions"><Button variant="ghost" className="secondary-button" onClick={copyAuthorization}><Clipboard size={16} />{copied ? t.copied : t.copy}</Button><Button variant="ghost" className="primary-button" disabled={!verified || !factoryConfigured || chainBusy} onClick={submitAuthorization}>{language === 'en' ? 'Relay with wallet' : '通过钱包代发'}<ArrowRight size={16} /></Button></div></div>}
              </div>}
            </div>}
          </div>
        </section>

        <section id="security" className="security-section">
          <div className="section-heading"><p className="eyebrow"><span />{t.securityLabel}</p><h2>{t.securityTitle}</h2><p>{t.securityBody}</p></div>
          <div className="security-grid"><article><ShieldCheck /><h3>{t.audit}</h3><p>{t.auditBody}</p></article><article><KeyRound /><h3>{t.keyRisk}</h3><p>{t.keyRiskBody}</p></article><article><LockKeyhole /><h3>{t.callRisk}</h3><p>{t.callRiskBody}</p></article></div>
        </section>
      </main>
      <footer><a className="brand" href="#top"><SealMark size={32} /><span>QSEAL</span></a><p>{t.footer}</p><span>{t.status}</span></footer>
    </div>
  );
}
