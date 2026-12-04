## QSEAL independent page integration
- [x] Mount the delivered QSEAL prototype at /qseal without changing ANTAGENT navigation or deployment.
- [x] Verify local identity, signing and mobile rendering; 13 tests pass and browser signing confirms local verification. No deployment or real funds.

## Completed: QSEAL independent post-quantum vault
- [x] Build an independent QSEAL web app with bilingual create, restore, asset, transfer and security screens.
- [x] Implement SLH-DSA vault contracts and browser signing with public test vectors.
- [x] Test contract invariants and end-to-end signing; measure gas and document audit limits.
- [x] Package the standalone source without changing ANTAGENT pages, contracts or deployment.

# Standalone FAGENT
- [x] 全站补充明确标注的本地演示数据，展示铸造进度、卡牌市场、金库、阶梯认购与对决状态，不开放真实交易；十页、筛选和详情交互、手机显示验证通过。
- [x] 以 ANTAGENT-flattened-2.zip 同步付费卡、团队卡、团队代币及开池销毁数量，保留未部署状态和现有环形图。
- [x] 首页新增价格进度试算，阶梯铸造页补充档位价格表、封顶位置、折扣金额与跨档示例；未上线不展示虚构实时价格或铸造数量。
- [x] 新增阶梯折扣铸造独立导航与页面，合并阶梯价格、持有折扣和费用试算，保留原有页面。
- [x] 逐页检查全站中英文实际文案，清理首页艺术参数、重复未开放提示、金库与指令中的内部术语，并纠正分享信息中的旧 BNB 分红描述。
- [x] 清理规则与各页面中的版本对比、迁移说明和内部措辞，面向参与者说明权益、费用与条件，保留未开放及风险提示。
- [x] 将试算输入改为全站已售付费卡数量，稀有度统一展示相对普通卡的分红倍数，保持合约规则不变。
- [x] 核对 2026-11-22 ANTAGENT 合约，新增稀有度导航与四档权重介绍，同步 ANTB 底池、身份折扣、阶梯价格、供应、税收、转卡释放与对决；按用户确认的未部署状态隔离旧数据和指令，51 项测试通过，桌面/手机导航与折扣试算验证通过。
- [x] Produce approximately 10-second MINT.AI English motion-graphics film; confirm final MP4 exists and inspect card/end frames; report audio-listening and continuous-motion review limits.
- [x] Respond to the user's stalled-video concern and retrieve the completed film without restarting production.
- [x] Deliver three new 1500×500 MINT.AI covers (lacquer gesture, satin impression, ink loop) after rejection of the previous directions; verify dimensions and inspect each image; website unchanged.
- [x] Remove accumulating card-animation path shadows with fully cleared frames and bounded live paths; soften foil/glare overlays and verify live motion, pointer effects, mobile resize and static reduced-motion rendering.
- [x] Deepen homepage editorial layout and coordinated motion; verify three viewport widths, interactive controls, reduced-motion art, resize redraw and six existing rule tests.
- [x] Deliver standalone merge-tiered v2 package: preserve equal batch allocation, capped price ladder, 78 local tests passing across final suite runs, independently compiled flattened files and inspected 41-file ZIP. Mainnet fork not rerun; live website and deployment unchanged.
- [x] Package the proposed reserve-distribution edition as ten design and accounting files; verify all 389 tiers and inspect the ZIP, without changing the live website or contract.
- [x] Close public access to unused CATCH places/spawns without deleting records; live permissions verified, basic security rescan clear, 16 tests pass, all five FAGENT pages and current-vault command copying verified. Deep code analysis is not covered by this rescan.
- [x] Replace header wallet entry with persistent Chinese/English switching; translate all pages, dialogs, errors and Agent commands; verify both languages, five mobile pages and unchanged transaction parameters; 21 tests pass.
- [x] Match reference market statistics and missing order controls using real chain data; verify fee-estimated volume, recent-range trades, escrow, batch purchase, listing and bid commands across desktop/mobile; 17 tests pass. Actual sell execution awaits user-confirmed orders and is not submitted by the website.
- [x] Connect verified deployed Vault reads, supply, batch timer, real market orders/history and ledger; remove simulated actions.
- [x] Generate ABI from selected Solidity; wire real-address Agent commands and wallet-address/card checks without wallet login.
- [x] Verify live reads, command flow, empty/error states, desktop/mobile and contract rule tests; real money transactions are not submitted by this website.
- [x] Split top navigation into independent mint, market, commands and vault pages; preserve rules copy and design.
- [x] Verify direct visits, refresh, navigation and preview actions across desktop and mobile.
- [x] Record the selected contract and compare updated rule copy against its behavior.
- [x] Update only the rules page and verify it, leaving other pages and preview logic unchanged.
- [x] Remove old site pages, map services, contracts and images; use FAGENT at `/` and rules at `/rules`.
- [x] Transfer the approved logo and card artwork into this project's asset storage.
- [x] Replace copied database migrations with an empty migration set; leave hosted records untouched.
- [x] Remove unused map dependencies and Cloud-auth initialization from the preview.
- [x] Verify mint preview, market sides, command copying, ledger, rules navigation and mobile display; 7 model tests passed.
- [x] Build code-art UI for undeployed Flap Pool edition (address blank, display-only).
- [x] Replace the old homepage with the new pool-edition page, remove the separate navigation entry, and verify the homepage interaction.
- [x] Refine homepage typography, compact card proportions, static metrics, lifecycle spacing and mobile navigation; verify three viewport widths, phase switches, random cards and six rule tests.
- [x] Cancel obsolete game-secret updates because the retained pages no longer use them; stored secret values were not changed.
- [x] Rename visible branding FAGENT → 7AGENT (code identifiers unchanged), replace image logo with gold text wordmark, add golden digital-rain hero animation; 26 rule tests pass, tsgo clean, homepage verified in browser.
- [x] Recolor: black background kept, all buttons and active accents switched to butterfly violet, collectible card frame/foil/art/serial kept gold; 33 rule tests pass, build OK, card and button colors measured in the live preview.
- [x] Strip team-card wording and the trading-tax-destination calculator from the homepage, keeping that disclosure in `/rules`; 6 pool-edition tests pass, tsgo clean, homepage text checked in the browser.

- [x] 首页铸造数据面板（演示数据，部署后换链上）
- [x] 规则页改为开池版合约
- [x] 规则页按方案1写明 97,479,938 枚开池时打进黑洞销毁，全部分配完毕；合约由用户自行修改后发回
- [x] 规则页「地板基金」按合约讲清用途与细节：托底抬地板价、税入 30%、0.02 BNB 触发储备、每 30 分钟从最低挂单往上扫、卖家拿挂单价+累计分红、封顶 0.00245/0.0049、买走即销毁卡与未领代币；14 项测试通过，build OK，浏览器确认

- [x] 接入 2026-11-18 提供的六个部署地址：核对卡牌源码与链上接口、读取真实预售数据、更新指令及订单簿，并明确金库尚未创建；六页、真实卡牌查询和铸造指令验证通过，测试通过；升级管理原地址为 41 位，保留展示不调用，等待用户确认。
- [x] 代币经济环形图把团队卡那一段画成虚线并标「锁仓」，列表行加「锁仓中」胶囊，图下加一句说明；7 项测试通过，build OK，浏览器确认
- [x] 重新打包整站 UI 为 ZIP（含电影感片头、卡牌「7」动效、六页面、中英文、原图与样式）；解包后类型检查通过、37 项测试通过
- [x] 按 MINT.AI 品牌重新打包整站 UI 为 `mint-ai-ui.zip`（六页面、电影感片头、卡牌「AI」动效、中英文、原图与样式）；解压后类型检查通过、37 项测试通过，不含依赖、密钥与后端集成
