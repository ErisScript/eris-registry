// ErisScript Official Website & Integrated Package Registry Portal

const ORG_URL = "https://github.com/ErisScript";
const REGISTRY_RAW_INDEX = "https://raw.githubusercontent.com/ErisScript/eris-registry/main/index.json";
const REGISTRY_RAW_SEARCH = "https://raw.githubusercontent.com/ErisScript/eris-registry/main/site/data/search.json";

// ==================== Audited v1.3.0 / v1.3.1 Benchmark Data ====================
// 1 warmup + 9 interleaved round-robin runs on Linux x64 (Ubuntu 24.04 VM).
const BENCH_DATA = [
  { name: "fib(38) [CLI arg]",      eris: 0.0087, sd: 0.0004, min: 0.0084, max: 0.0097, rust: 0.1745, c: 0.1721, vsRust: "20.04×", vsC: "19.76×", ct: "0.242s", size: "134,520 / 116,952 B", tone: "info", noteJa: "20.04× vs Rust（漸化式変換）", noteEn: "20.04× vs Rust (recurrence opt)" },
  { name: "fib(40) [CLI arg]",      eris: 0.0159, sd: 0.0018, min: 0.0144, max: 0.0198, rust: 0.4390, c: 0.4403, vsRust: "27.66×", vsC: "27.74×", ct: "0.242s", size: "134,520 / 116,952 B", tone: "info", noteJa: "27.66× vs Rust（漸化式変換）", noteEn: "27.66× vs Rust (recurrence opt)" },
  { name: "sieve (10×10⁷)",         eris: 0.5088, sd: 0.0242, min: 0.4768, max: 0.5617, rust: 0.5133, c: 0.6223, vsRust: "1.01×",  vsC: "1.22×",  ct: "0.117s", size: "113,912 / 100,496 B", tone: "tie",  noteJa: "1.01×（誤差範囲・Rust 同等）", noteEn: "1.01× (within noise, ~tie)" },
  { name: "intloop (10⁸)",          eris: 0.5559, sd: 0.0099, min: 0.5428, max: 0.5696, rust: 0.6276, c: 0.6451, vsRust: "1.13×",  vsC: "1.16×",  ct: "0.105s", size: "113,912 / 100,496 B", tone: "ok",   noteJa: "1.13× vs Rust（urem 高速経路）", noteEn: "1.13× vs Rust (urem fast path)" },
  { name: "strings (300×800KB)",    eris: 0.3045, sd: 0.0221, min: 0.2920, max: 0.3652, rust: 0.8606, c: 0.6850, vsRust: "2.83×",  vsC: "2.25×",  ct: "0.111s", size: "118,008 / 104,592 B", tone: "ok",   noteJa: "2.83× vs Rust（遅延分割ビュー）", noteEn: "2.83× vs Rust (lazy split view)" },
  { name: "structs (Vec3[10]×50M)", eris: 0.8038, sd: 0.0311, min: 0.7943, max: 0.8817, rust: 0.3148, c: 0.1891, vsRust: "0.39×",  vsC: "0.24×",  ct: "0.135s", size: "113,912 / 100,496 B", tone: "warn", noteJa: "0.39×（Rust 比 2.55× 低速）", noteEn: "0.39× (2.55× slower than Rust)" },
  { name: "hello (startup only)",   eris: 0.0027, sd: 0.0008, min: 0.0024, max: 0.0050, rust: 0.0030, c: 0.0025, vsRust: "—",      vsC: "—",      ct: "0.092s", size: "113,912 / 100,496 B", tone: "tie",  noteJa: "起動遅延のみ（98.1 KB strip）", noteEn: "Startup only (98.1 KB strip)" },
];

// ==================== Verified Code Snippets ====================
const CODE = {
  jsxShort: `// JSX lowers directly to chained methods (zero VDOM)
const testsSig = signal(87);
const statusLabel = computed(() => \`TESTS: \${testsSig.get()}/87 PASS\`);

function buildJsxDashboard(): UiNode {
  return (
    <Window
      title="ErisScript v1.3.1  //  std:ui + wgpu-native"
      width={960} height={600} padding={20} gap={12}
      bg="#0F172A" borderColor="#334155" borderWidth={1} radius={14}
    >
      <HStack height={144} gap={14}>
        <Card flex={3} padding={18} gap={10} bg="#162033" radius={12}>
          <Text text="ErisScript v1.3.1" fontSize={22} color="#F8FAFC" />
          <Text text="Self-hosted LLVM 18 AOT / Zero Rust / WebGPU UI" fontSize={12} color="#94A3B8" />
          <HStack height={38} gap={12}>
            <Button width={196} height={38} text="eris build --release" bg="#F43F5E" color="#FFFFFF" radius={8} />
            <Badge width={156} height={28} text="ALL-IN-ONE PKG" bg="#2A1626" color="#FB7185" radius={14} />
          </HStack>
        </Card>
        <Card flex={2} padding={16} gap={8} bg="#162033" radius={12}>
          <Text text="Release Health" fontSize={14} color="#CBD5E1" />
          <Badge height={26} text={statusLabel.get()} bg="#132A24" color="#34D399" radius={13} />
          <Badge height={26} text="Linux RSS Leak: 0 KB" bg="#14233A" color="#60A5FA" radius={13} />
        </Card>
      </HStack>
    </Window>
  );
}`,
  chainShort: `// Fluent chained-method API (produces the EXACT same UiNode tree)
function buildChainedDashboard(): UiNode {
  return Window()
    .title("ErisScript v1.3.1  //  std:ui + wgpu-native")
    .width(960).height(600).padding(20).gap(12)
    .bg("#0F172A").borderColor("#334155").borderWidth(1).radius(14)
    .child(
      HStack().height(144).gap(14)
        .child(
          Card().flex(3).padding(18).gap(10).bg("#162033").radius(12)
            .child(Text().text("ErisScript v1.3.1").fontSize(22).color("#F8FAFC"))
            .child(Text().text("Self-hosted LLVM 18 AOT / Zero Rust / WebGPU UI").fontSize(12).color("#94A3B8"))
            .child(
              HStack().height(38).gap(12)
                .child(Button().width(196).height(38).text("eris build --release").bg("#F43F5E").color("#FFFFFF").radius(8))
                .child(Badge().width(156).height(28).text("ALL-IN-ONE PKG").bg("#2A1626").color("#FB7185").radius(14))
            )
        )
        .child(
          Card().flex(2).padding(16).gap(8).bg("#162033").radius(12)
            .child(Text().text("Release Health").fontSize(14).color("#CBD5E1"))
            .child(Badge().height(26).text(statusLabel.get()).bg("#132A24").color("#34D399").radius(13))
            .child(Badge().height(26).text("Linux RSS Leak: 0 KB").bg("#14233A").color("#60A5FA").radius(13))
        )
    );
}`,
  wgpuBuild: `# 1. Compile the thin wgpu-native bridge (WGSL SDF + RGBA readback)
gcc -O2 -I /path/to/wgpu-native/include -c examples/wgpu_ui_bridge.c -o /tmp/wgpu_ui_bridge.o
ar rcs /tmp/libwgpu_ui_bridge.a /tmp/wgpu_ui_bridge.o

# 2. Build examples/wgpu_ui_app.ers natively with ErisScript
eris build examples/wgpu_ui_app.ers --release \\
  -I /path/to/wgpu-native/include -I examples \\
  -L /path/to/wgpu-native/lib -L /tmp \\
  --link wgpu_ui_bridge --link wgpu_native \\
  -o /tmp/wgpu_ui_app

# 3. Render 960x600 PNG using Vulkan + pure ErisScript PNG encoder
LD_LIBRARY_PATH=/path/to/wgpu-native/lib /tmp/wgpu_ui_app docs/images/wgpu_ui_demo.png`,
  httpEx: `import { HttpServer, HttpRouter, HttpRequest, HttpResponse } from "std:http";

const router = new HttpRouter()
  .get("/ping", (req: HttpRequest): HttpResponse => HttpResponse.text("pong"))
  .get("/api/info", (req: HttpRequest): HttpResponse =>
    HttpResponse.json('{"lang":"ErisScript","version":"1.3.0"}')
  )
  .post("/echo", (req: HttpRequest): HttpResponse => HttpResponse.text(req.body));

const server = HttpServer.bind("127.0.0.1", 8080);
console.log(\`listening on :\${server.localPort()}\`);
server.serve((req: HttpRequest): HttpResponse => router.handle(req));`,
  syncEx: `import { Mutex, atomic } from "std:sync";

const counter = new Mutex<int>(0);

async function worker(steps: int): int {
  let local = 0;
  for (let i = 0; i < steps; i++) {
    local += i;
  }
  return counter.update((v: int): int => v + local);
}

const results = await Promise.all([worker(10000), worker(20000)]);
console.log(atomic(() => counter.get()));`,
  wasmEx: `import { WasmInstance } from "std:wasm";

// Load any .wasm module with deterministic fuel & memory limits
const mod = WasmInstance.fromFile("./math.wasm", 10000, 1);
console.log(mod.call("add", [17, 25]));  // 42
mod.writeString(0, "eris-wasm");
console.log(mod.readString(0, 9));       // eris-wasm
console.log(mod.remainingFuel() > 0);    // true
mod.close();`,
};

// ==================== Translations (JA / EN) ====================
const I18N = {
  ja: {
    "nav.home": "ホーム",
    "nav.docs": "ドキュメント",
    "nav.registry": "レジストリ",
    "nav.examples": "作例",
    "nav.benchmarks": "ベンチマーク",
    "hero.eyebrow": "ErisScript 公式サイト",
    "hero.title": "JavaScript の構文のまま、ネイティブへ。",
    "hero.lead": "静的型付け・LLVM 18 AOT コンパイル・完全セルフホスト言語。VM も JIT も挟まず機械語と WebAssembly へ直接変換し、仮想 DOM なしの JSX で wgpu-native UI も構築できます。",
    "hero.ctaDocs": "ドキュメントを読む",
    "hero.ctaRegistry": "パッケージを探す",
    "hero.ctaDownload": "ダウンロード",
    "metric.aot": "ネイティブ AOT &amp; Wasm32",
    "metric.size": "hello stripped（非 strip 111.2 KB）",
    "metric.tests": "言語テスト &amp; 固定点セルフホスト",
    "metric.zero": "Rust 依存・VM・仮想 DOM",
    "showcase.title": "std:ui + wgpu-native GUI デモ",
    "showcase.desc": "JSX 構文とチェーンメソッド構文の両方で同一のダッシュボードツリーを構築し、実機 wgpu-native（Vulkan / WGSL SDF シェーダ）で描画した実際のキャプチャです。クリックで拡大表示できます。",
    "showcase.more": "作例を見る →",
    "tab.chain": "チェーンメソッド",
    "tab.build": "ビルド手順",
    "features.title": "ErisScript の特長",
    "features.desc": "書きやすさと低レイヤ性能を両立するための設計。",
    "feat.1.t": "ネイティブ AOT コンパイル",
    "feat.1.d": "LLVM 18 で直接機械語を生成。VM・JIT・JS エンジン不要で、<code>hello</code> は <code>strip</code> 後 <code>98.1 KB</code>（非 strip <code>111.2 KB</code>）。",
    "feat.2.t": "厳格な静的型付け",
    "feat.2.d": "<code>any</code> / <code>unknown</code> / <code>undefined</code> を廃止。<code>T?</code>・<code>struct</code>（値型）・単相化ジェネリクスを搭載。",
    "feat.3.t": "仮想 DOM なし JSX",
    "feat.3.d": "JSX をパーサー段階で <code>.prop()</code> / <code>.child()</code> のチェーンメソッドへ直接展開。<code>wgpu-native</code> や DOM に最適。",
    "feat.4.t": "Wasm 出力 & 直接 import",
    "feat.4.d": "<code>--target wasm32</code> でブラウザ・Zed 拡張を出力可能。さらに Rust 風に <code>.wasm</code> を直接インポートできます。",
    "feat.5.t": "C 相互運用 & 自動メモリ管理",
    "feat.5.d": "<code>import { ... } from \"c:header.h\"</code> で C ヘッダを直接読込。参照カウント＋適応的循環参照回収でリークを解消。",
    "feat.6.t": "完全セルフホスト & 公式レジストリ",
    "feat.6.d": "ErisScript 自身＋最小 C11 ランタイムで構成（脱 Rust 完了）。<code>eris search</code> / <code>install -r</code> / <code>update</code> を標準装備。",
    "homeBench.title": "Linux x64 マイクロベンチマーク再監査（v1.3.0 / v1.3.1）",
    "homeBench.desc": "5 つの小さなマイクロベンチマーク＋起動時間・サイズの 9 ラウンド交互計測（中央値 ± 標準偏差）。あらゆる処理で Rust/C を上回るという主張ではありません。",
    "homeBench.more": "詳細データ・objdump 解説 →",
    "docs.title": "ドキュメント",
    "docs.subtitle": "インストールから CLI、言語仕様、eris.toml、標準ライブラリ、C / wgpu-native / Wasm 連携まで。",
    "doc.nav.quickstart": "クイックスタート",
    "doc.nav.cli": "CLI & オプション",
    "doc.nav.lang": "言語仕様・JSX",
    "doc.nav.toml": "eris.toml 設定",
    "doc.nav.std": "標準ライブラリ",
    "doc.nav.interop": "C / wgpu / Wasm",
    "doc.nav.publish": "パッケージ公開",
    "reg.title": "パッケージレジストリ",
    "reg.subtitle": "公式レジストリ ErisScript/eris-registry を公式サイト内に統合。GitHub Releases と SHA-256 で検証されたパッケージを <code>eris install &lt;name&gt;</code> で即座に導入できます。",
    "reg.searchPlaceholder": "パッケージ名・説明・キーワードで検索…",
    "reg.publishBtn": "パッケージを公開",
    "reg.emptyTitle": "該当するパッケージがまだありません",
    "reg.emptyDesc": "<a href=\"https://github.com/ErisScript/eris-registry\" target=\"_blank\" rel=\"noreferrer\">ErisScript/eris-registry</a> へ Pull Request を送ることで最初のパッケージを公開できます。",
    "reg.guideBtn": "公開ガイド（CONTRIBUTING.md）",
    "ex.title": "作例・wgpu-native ショーケース",
    "ex.subtitle": "実際の wgpu-native 描画キャプチャ、JSX / チェーンメソッド両対応コード、HTTP サーバー、非同期同期プリミティブ、Wasm 連携の例。",
    "ex.wgpu.desc": "JSX 構文とチェーンメソッド構文の両方で完全に同一の UiNode ツリー（48 ノード）を生成し、<code>renderToString(jsx) === renderToString(chained)</code> を実行時検証。Vulkan（llvmpipe / 実 GPU）+ WGSL SDF シェーダでオフスクリーン描画し、純 ErisScript PNG エンコーダで保存した実画像です。",
    "ex.http.desc": "<code>HttpRouter</code> のチェーンメソッド API で GET/POST ルートを簡潔に定義できます。",
    "ex.sync.desc": "独自構文なしで安全な共有状態とマルチコア並列処理を書けます。",
    "ex.wasm.desc": "ネイティブ実行ファイルから外部 <code>.wasm</code> を直接呼び出し、燃料（fuel）制限やメモリ上限も制御可能です。",
    "bench.title": "マイクロベンチマーク再監査（v1.3.0 / v1.3.1）",
    "bench.subtitle": "Linux x64（Ubuntu 24.04 VM）上で 5 つの小さなマイクロベンチマーク＋起動時間・サイズを 9 ラウンド交互計測した中央値 ± 標準偏差（min–max）です。あらゆる処理で Rust / C を上回るという主張ではありません。",
    "bench.tableTitle": "詳細データ（9 ラウンド交互計測）",
    "th.bench": "ベンチマーク",
    "th.vsRust": "Rust 比",
    "th.vsC": "C 比",
    "th.compile": "コンパイル",
    "th.size": "非 strip / strip",
    "bench.note": "完全な計測ログ・objdump -d 抜粋・過去バージョンの記録は",
    "bench.noteEnd": "を参照してください。",
    "faster": "高速",
    "qs.c1": "# ビルド &amp; 実行（ネイティブ / Wasm32）",
    "qs.c2": "# パッケージ検索・導入・一括解決",
    "qs.c3": "# ブラウザ向け Wasm32 出力",
    "qs.c4": "# コンパイラ本体のアップデート",
  },
  en: {
    "nav.home": "Home",
    "nav.docs": "Docs",
    "nav.registry": "Registry",
    "nav.examples": "Examples",
    "nav.benchmarks": "Benchmarks",
    "hero.eyebrow": "ErisScript Official Site",
    "hero.title": "JavaScript syntax, native speed.",
    "hero.lead": "A statically typed, LLVM 18 AOT-compiled, fully self-hosted language. Compiles straight to native machine code and WebAssembly with zero VM, zero JIT, zero Rust, and zero-VDOM JSX for wgpu-native UIs.",
    "hero.ctaDocs": "Read Docs",
    "hero.ctaRegistry": "Browse Registry",
    "hero.ctaDownload": "Download",
    "metric.aot": "Native AOT &amp; Wasm32",
    "metric.size": "hello stripped (111.2 KB unstripped)",
    "metric.tests": "Language tests &amp; fixed-point self-host",
    "metric.zero": "Rust deps, VM, or Virtual DOM",
    "showcase.title": "std:ui + wgpu-native GUI Demo",
    "showcase.desc": "Both JSX and fluent chained methods construct the exact same dashboard tree, rendered on a real wgpu-native Vulkan device with a WGSL SDF shader. Click the image to enlarge.",
    "showcase.more": "View Examples →",
    "tab.chain": "Chained Methods",
    "tab.build": "Build & Run",
    "features.title": "Why ErisScript",
    "features.desc": "Designed for JavaScript familiarity with systems-level performance.",
    "feat.1.t": "Native AOT Compilation",
    "feat.1.d": "Generates machine code directly via LLVM 18. No VM or JIT — <code>hello</code> is <code>98.1 KB</code> stripped (<code>111.2 KB</code> unstripped).",
    "feat.2.t": "Strict Static Typing",
    "feat.2.d": "No <code>any</code>, <code>unknown</code>, or <code>undefined</code>. Safe <code>T?</code> nullables, C-compatible value <code>struct</code>s, and monomorphized generics.",
    "feat.3.t": "Zero-VDOM JSX",
    "feat.3.d": "JSX lowers directly in the parser to <code>.prop()</code> / <code>.child()</code> fluent method chains — ideal for <code>wgpu-native</code> and DOM.",
    "feat.4.t": "Wasm32 Output & Import",
    "feat.4.d": "Compile to browser or Zed extensions via <code>--target wasm32</code>, and import <code>.wasm</code> modules directly from native apps.",
    "feat.5.t": "C Interop & Automatic Memory",
    "feat.5.d": "Directly <code>import</code> C headers (<code>c:header.h</code>). RC plus adaptive cycle collection eliminates Linux memory leaks.",
    "feat.6.t": "Self-hosted & Official Registry",
    "feat.6.d": "Built in ErisScript + minimal C11 runtime (zero Rust). Ships with <code>eris search</code>, <code>install -r</code>, and <code>update</code>.",
    "homeBench.title": "Linux x64 Microbenchmark Audit (v1.3.0 / v1.3.1)",
    "homeBench.desc": "9 interleaved round-robin runs (median ± sd) across 5 small microbenchmarks plus startup/size — NOT a claim of universal superiority over Rust/C.",
    "homeBench.more": "Full stats & objdump notes →",
    "docs.title": "Documentation",
    "docs.subtitle": "Installation, CLI reference, language specification, eris.toml, standard library, C / wgpu-native / Wasm interop, and publishing packages.",
    "doc.nav.quickstart": "Quickstart",
    "doc.nav.cli": "CLI & Flags",
    "doc.nav.lang": "Language & JSX",
    "doc.nav.toml": "eris.toml Config",
    "doc.nav.std": "Standard Library",
    "doc.nav.interop": "C / wgpu / Wasm",
    "doc.nav.publish": "Publishing",
    "reg.title": "Package Registry",
    "reg.subtitle": "Integrated directly from ErisScript/eris-registry. Install SHA-256 verified packages with <code>eris install &lt;name&gt;</code>.",
    "reg.searchPlaceholder": "Search packages by name, description, or keyword…",
    "reg.publishBtn": "Publish a Package",
    "reg.emptyTitle": "No matching packages yet",
    "reg.emptyDesc": "Submit the first package via Pull Request to <a href=\"https://github.com/ErisScript/eris-registry\" target=\"_blank\" rel=\"noreferrer\">ErisScript/eris-registry</a>.",
    "reg.guideBtn": "Publishing Guide (CONTRIBUTING.md)",
    "ex.title": "Examples & wgpu-native Showcase",
    "ex.subtitle": "Real wgpu-native GPU capture, identical JSX and chained-method trees, HTTP router, async synchronization, and Wasm embedding.",
    "ex.wgpu.desc": "Builds the exact same 48-node UiNode tree with both JSX and chained methods, asserts <code>renderToString(jsx) === renderToString(chained)</code>, renders via Vulkan + WGSL SDF shader, and writes the PNG using a pure ErisScript encoder.",
    "ex.http.desc": "Define GET/POST routes concisely with the fluent <code>HttpRouter</code> API.",
    "ex.sync.desc": "Write safe shared state and multicore concurrency with zero custom syntax.",
    "ex.wasm.desc": "Invoke external <code>.wasm</code> modules from native code with fuel metering and memory limits.",
    "bench.title": "Fair Microbenchmark Audit (v1.3.0 / v1.3.1)",
    "bench.subtitle": "Median ± stdev (min–max) across 9 interleaved rounds on Linux x64 (Ubuntu 24.04 VM) for 5 small microbenchmarks plus startup/size. Not a claim of universal superiority over Rust or C.",
    "bench.tableTitle": "Detailed Results (9 Interleaved Rounds)",
    "th.bench": "Benchmark",
    "th.vsRust": "vs Rust",
    "th.vsC": "vs C",
    "th.compile": "Compile",
    "th.size": "Unstripped / Stripped",
    "bench.note": "For complete logs, objdump -d excerpts, and historical numbers, see",
    "bench.noteEnd": ".",
    "faster": "faster",
    "qs.c1": "# Build &amp; run (native / Wasm32)",
    "qs.c2": "# Search &amp; install packages",
    "qs.c3": "# Compile to Wasm32 for browsers",
    "qs.c4": "# Self-update the compiler",
  },
};

// ==================== Docs HTML (JA & EN) ====================
const STD_MODULES = [
  ["std:fs", "ファイル読み書き・ディレクトリ・stat"],
  ["std:path", "OS 差異吸収パス操作"],
  ["std:io", "stdin / stdout / stderr"],
  ["std:os", "環境変数・プラットフォーム・PID"],
  ["std:process", "args・exit・spawnSync"],
  ["std:time", "時刻・モノトニック計測・sleep"],
  ["std:json", "JSON パース・シリアライズ"],
  ["std:encoding", "UTF-8 TextEncoder / TextDecoder"],
  ["std:bytes", "バイナリ変換（toU8 / hex 等）"],
  ["std:crypto", "SHA-256 / HMAC / CSPRNG"],
  ["std:regex", "正規表現"],
  ["std:channel", "タスク間メッセージチャネル"],
  ["std:sync", "Mutex / RwLock / atomic / Once"],
  ["std:ui", "Signal / UiNode / computeLayout / JSX"],
  ["std:dom", "ブラウザ DOM バインディング（wasm32）"],
  ["std:wasm", "燃料制限付き Wasm ホスト（WasmInstance）"],
  ["std:net", "POSIX / Win32 TCP ソケット"],
  ["std:http", "HTTP/1.1 サーバー・HttpRouter・クライアント"],
  ["std:sqlite", "SQLite3 バインディング"],
  ["std:c", "所有権付き C 文字列（toCString 等）"],
  ["std:test", "ユニットテストアサーション"],
];

function buildDocsSections(lang) {
  const isJa = lang === "ja";
  const stdCards = STD_MODULES.map(([m, d]) => `<div class="std-card"><code>${m}</code><p>${d}</p></div>`).join("");
  return {
    quickstart: isJa ? `
      <h2>クイックスタート</h2>
      <p><a href="https://github.com/ErisScript/erisscript/releases" target="_blank" rel="noreferrer">GitHub Releases</a> から各 OS 向け All-in-One パッケージを取得できます（既存環境は <code>eris update @latest</code> で更新）。</p>
      <ul>
        <li><strong>Windows (x64)</strong>: <code>erisscript-windows-x64-setup.exe</code> を実行（管理者権限不要・ユーザー PATH 自動設定）</li>
        <li><strong>Linux (x64) / macOS (arm64, x64)</strong>: アーカイブを展開して <code>./install.sh</code> を実行</li>
        <li><strong>Android (Termux)</strong>: <code>arm64</code> / <code>x64</code> / <code>x86</code> 向けランタイム＋<code>std</code> バンドル</li>
      </ul>
      <h3>最初のプログラム</h3>
      <pre><code>// hello.ers
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}
console.log(greet("ErisScript"));</code></pre>
      <pre><code>eris check hello.ers
eris build hello.ers --release -o hello
./hello
# または 1 コマンドで実行:
eris run hello.ers --release</code></pre>
    ` : `
      <h2>Quickstart</h2>
      <p>Download All-in-One packages from <a href="https://github.com/ErisScript/erisscript/releases" target="_blank" rel="noreferrer">GitHub Releases</a>. Upgrade existing installs anytime with <code>eris update @latest</code>.</p>
      <ul>
        <li><strong>Windows (x64)</strong>: Run <code>erisscript-windows-x64-setup.exe</code> (no admin required, updates user PATH)</li>
        <li><strong>Linux (x64) / macOS (arm64, x64)</strong>: Extract the archive and run <code>./install.sh</code></li>
        <li><strong>Android (Termux)</strong>: Runtime + <code>std</code> bundles for <code>arm64</code> / <code>x64</code> / <code>x86</code></li>
      </ul>
      <h3>Hello World</h3>
      <pre><code>// hello.ers
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}
console.log(greet("ErisScript"));</code></pre>
      <pre><code>eris check hello.ers
eris build hello.ers --release -o hello
./hello
# or compile &amp; run in one step:
eris run hello.ers --release</code></pre>
    `,
    cli: `
      <h2>${isJa ? "CLI サブコマンド & フラグ" : "CLI Commands & Flags"}</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Command</th><th>${isJa ? "説明" : "Description"}</th></tr></thead>
          <tbody>
            <tr><td><code>eris check [&lt;file.ers&gt;]</code></td><td>${isJa ? "モジュール解決と静的型チェックのみ実行" : "Type-check and resolve modules only"}</td></tr>
            <tr><td><code>eris build [&lt;file.ers&gt;] [-o &lt;out&gt;]</code></td><td>${isJa ? "ネイティブバイナリ / Wasm32 へコンパイル（省略時は eris.toml を参照）" : "Compile to native binary or Wasm32 (uses eris.toml if omitted)"}</td></tr>
            <tr><td><code>eris run [&lt;file.ers&gt;] [args...]</code></td><td>${isJa ? "一時ビルドしてそのまま実行・終了後削除" : "Compile to temp binary, run with args, and clean up"}</td></tr>
            <tr><td><code>eris fmt [--write|-w] [--check]</code></td><td>${isJa ? "JSX・テンプレート対応コードフォーマッタ" : "Code formatter supporting JSX and templates"}</td></tr>
            <tr><td><code>eris lsp</code></td><td>${isJa ? "LSP 3.17 言語サーバー（stdio）" : "LSP 3.17 language server over stdio"}</td></tr>
            <tr><td><code>eris search [query]</code></td><td>${isJa ? "公式レジストリ（ErisScript/eris-registry）を検索" : "Search ErisScript/eris-registry"}</td></tr>
            <tr><td><code>eris install [-r [eris.toml] | &lt;pkg&gt;[@ver]]</code></td><td>${isJa ? "eris.toml 依存一括取得 / 個別導入（SHA-256 検証付き）" : "Install dependencies from eris.toml or a registry package (SHA-256 verified)"}</td></tr>
            <tr><td><code>eris update [@latest | vX.Y.Z | --check]</code></td><td>${isJa ? "GitHub Releases から ErisScript 本体を更新" : "Self-update ErisScript from GitHub Releases"}</td></tr>
            <tr><td><code>eris cache &lt;status|prune|clear&gt;</code></td><td>${isJa ? "ビルドキャッシュ・共有ストアの確認・削除" : "Inspect, prune, or clear build cache &amp; store"}</td></tr>
          </tbody>
        </table>
      </div>
      <h3>${isJa ? "主なフラグ" : "Common Flags"}</h3>
      <pre><code>--debug / --release      # -O0 (overflow checked) / -O3 (wrapping)
-O0 / -O1 / -O2 / -O3    # override optimization level only
--target wasm32          # output WebAssembly module
--cpu native             # LLVM target CPU
--link &lt;lib&gt; -L &lt;dir&gt; -I &lt;dir&gt;
--timings / --no-config  # phase timings / ignore eris.toml [build]
--emit-ir / --dump-mir   # inspect LLVM IR / MIR</code></pre>
    `,
    lang: `
      <h2>${isJa ? "言語仕様・JSX・プロトタイプ拡張" : "Language Features, JSX & Prototypes"}</h2>
      <ul>
        <li>${isJa ? "JavaScript 準拠の構文・ASI・<code>number</code>=<code>float64</code>、<code>int</code>=<code>int64</code>" : "JavaScript syntax &amp; ASI; <code>number</code>=<code>float64</code>, <code>int</code>=<code>int64</code>"}</li>
        <li>${isJa ? "<code>any</code> / <code>unknown</code> / <code>undefined</code> なし。Null 安全な <code>T?</code>・<code>?.</code>・<code>??</code>" : "No <code>any</code>, <code>unknown</code>, or <code>undefined</code>; null-safe <code>T?</code>, <code>?.</code>, <code>??</code>"}</li>
        <li>${isJa ? "<code>struct</code> は C 互換レイアウトの値型（コピー意味論・RC ゼロ）" : "<code>struct</code> provides C-compatible value types (copy semantics, zero RC overhead)"}</li>
        <li>${isJa ? "v1.3.0 JS プロトタイプ拡張: <code>String.{trimStart, trimEnd, repeat, padStart, padEnd, lastIndexOf}</code>、<code>Array.{isEmpty, reverse, fill, concat}</code>" : "v1.3.0 prototype extensions: <code>String.{trimStart, trimEnd, repeat, padStart, padEnd, lastIndexOf}</code>, <code>Array.{isEmpty, reverse, fill, concat}</code>"}</li>
      </ul>
      <h3>${isJa ? "仮想 DOM なし JSX" : "Zero-VDOM JSX"}</h3>
      <p>${isJa ? "JSX はパーサー段階でチェーンメソッドへ直接展開されます。仮想 DOM の差分計算やヒープ負荷がありません。" : "JSX lowers directly to fluent method chains at parse time — no virtual DOM diffing overhead."}</p>
      <pre><code>// JSX input
&lt;Card padding={16} bg="#162033"&gt;
  &lt;Text text="Hello" fontSize={18} /&gt;
&lt;/Card&gt;

// Lowered directly to:
Card().padding(16).bg("#162033").child(
  Text().text("Hello").fontSize(18)
)</code></pre>
    `,
    toml: `
      <h2>${isJa ? "eris.toml プロジェクト設定" : "eris.toml Configuration"}</h2>
      <p>${isJa ? "v1.3.0 ではコンパイラのほぼ全オプションを <code>[build]</code> セクションで宣言でき、引数なしの <code>eris build</code> / <code>eris run</code> / <code>eris check</code> に対応しています。" : "Configure compiler options declaratively under <code>[build]</code> and run fileless <code>eris build</code> / <code>eris run</code> / <code>eris check</code>."}</p>
      <pre><code>[package]
name = "my-app"
version = "0.1.0"
entry = "src/main.ers"

[build]
out = "dist/my-app"
mode = "release"
opt_level = 3
cpu = "native"
timings = true
# target = "wasm32"
# link = ["wgpu_native"]
# link_dirs = ["/path/to/lib"]
# include_dirs = ["/path/to/include"]

[dependencies]
my_lib = { path = "../my-lib" }
# pkg = "1.0.0"            # from ErisScript/eris-registry
# git_dep = { git = "https://github.com/..." }</code></pre>
    `,
    std: `
      <h2>${isJa ? "標準ライブラリ（std:*）" : "Standard Library (std:*)"}</h2>
      <p>${isJa ? "全 21 モジュールを同梱。すべて ErisScript + 最小 C11 ランタイムで実装されています（脱 Rust 完了）。" : "21 built-in modules implemented in ErisScript + minimal C11 runtime (zero Rust)."}</p>
      <div class="std-grid">${stdCards}</div>
    `,
    interop: `
      <h2>${isJa ? "C 相互運用・wgpu-native・WebAssembly" : "C Interop, wgpu-native & WebAssembly"}</h2>
      <h3>${isJa ? "C ヘッダの直接 import" : "Direct C Header Import"}</h3>
      <pre><code>import { strlen, strcmp } from "c:string.h";
import { wgpuGetVersion } from "c:webgpu/wgpu.h";

unsafe {
  console.log(strlen("hello, libc")); // 11
  console.log(strcmp("a", "b") &lt; 0);  // true
}</code></pre>
      <div class="callout">
        ${isJa
          ? "C 関数呼び出し・生ポインタ操作はすべて <code>unsafe {}</code> ブロック内でのみ許可されます。<code>c:webgpu/wgpu.h</code> のような大規模 C API もそのまま読み込めます。"
          : "All C function calls and raw pointer operations are strictly scoped to <code>unsafe {}</code> blocks. Large C headers like <code>c:webgpu/wgpu.h</code> work out of the box."}
      </div>
      <h3>${isJa ? "WebAssembly 出力 & Zed 拡張" : "WebAssembly Target & Zed Extension"}</h3>
      <pre><code>eris build app.ers --target wasm32 --release -o app.wasm</code></pre>
    `,
    publish: `
      <h2>${isJa ? "公式レジストリへのパッケージ公開" : "Publishing to Eris Registry"}</h2>
      <p>${isJa ? "パッケージ本体は各作者の GitHub リポジトリ（Release tarball）で管理し、インデックスのみ <a href=\"https://github.com/ErisScript/eris-registry\" target=\"_blank\" rel=\"noreferrer\">ErisScript/eris-registry</a> へ PR 送信します。" : "Host your package source in your own GitHub Releases and submit metadata via Pull Request to <a href=\"https://github.com/ErisScript/eris-registry\" target=\"_blank\" rel=\"noreferrer\">ErisScript/eris-registry</a>."}</p>
      <pre><code>// packages/&lt;first-char&gt;/&lt;name&gt;.json
{
  "name": "my_pkg",
  "description": "Fast utility library for ErisScript",
  "repository": "https://github.com/your-name/my_pkg",
  "license": "MIT",
  "authors": ["Your Name"],
  "keywords": ["utility"],
  "latest": "1.0.0",
  "versions": {
    "1.0.0": {
      "tag": "v1.0.0",
      "tarball": "https://github.com/your-name/my_pkg/archive/refs/tags/v1.0.0.tar.gz",
      "sha256": "&lt;64-char lowercase hex&gt;",
      "eris": "&gt;=1.3.0"
    }
  }
}</code></pre>
      <p>${isJa ? "GitHub Actions がスキーマ・重複・既存バージョンの不変性・SHA-256・<code>eris.toml</code> の存在を自動検証します。" : "GitHub Actions automatically validates schema, duplicates, immutability, SHA-256 checksums, and <code>eris.toml</code> presence."}</p>
    `,
  };
}

// ==================== State ====================
let currentLang = localStorage.getItem("eris_lang") || "ja";
let currentDoc = "quickstart";
let registryItems = [];

// ==================== Helpers ====================
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
}

// ==================== Code Fill ====================
function initCodeBlocks() {
  document.getElementById("home-code-jsx").textContent = CODE.jsxShort;
  document.getElementById("home-code-chain").textContent = CODE.chainShort;
  document.getElementById("ex-code-jsx").textContent = CODE.jsxShort;
  document.getElementById("ex-code-chain").textContent = CODE.chainShort;
  document.getElementById("ex-code-build").textContent = CODE.wgpuBuild;
  document.getElementById("ex-code-http").textContent = CODE.httpEx;
  document.getElementById("ex-code-sync").textContent = CODE.syncEx;
  document.getElementById("ex-code-wasm").textContent = CODE.wasmEx;
}

// ==================== Benchmarks Rendering ====================
function renderBenchBars(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = BENCH_DATA.map((b) => {
    const maxVal = Math.max(b.eris, b.rust, b.c);
    const pct = (v) => Math.max(2, (v / maxVal) * 100).toFixed(1);
    const badgeText = currentLang === "ja" ? b.noteJa : b.noteEn;
    const toneClass = b.tone && b.tone !== "ok" ? ` ${b.tone}` : "";
    return `
      <div class="bench-row">
        <div class="bench-row-head">
          <span class="bench-name">${esc(b.name)}</span>
          <span class="bench-speedup${toneClass}">${esc(badgeText)}</span>
        </div>
        <div class="bar-group">
          <div class="bar-line">
            <span class="bar-lang">ErisScript</span>
            <div class="bar-track"><div class="bar-fill eris" style="width:${pct(b.eris)}%"></div></div>
            <span class="bar-time"><strong>${b.eris.toFixed(4)}s</strong></span>
          </div>
          <div class="bar-line">
            <span class="bar-lang">Rust -O</span>
            <div class="bar-track"><div class="bar-fill rust" style="width:${pct(b.rust)}%"></div></div>
            <span class="bar-time">${b.rust.toFixed(4)}s</span>
          </div>
          <div class="bar-line">
            <span class="bar-lang">C clang -O2</span>
            <div class="bar-track"><div class="bar-fill c" style="width:${pct(b.c)}%"></div></div>
            <span class="bar-time">${b.c.toFixed(4)}s</span>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function renderBenchTable() {
  const tbody = document.getElementById("bench-tbody");
  if (!tbody) return;
  const colorFor = (tone) => {
    if (tone === "warn") return "#fbbf24";
    if (tone === "info") return "#60a5fa";
    if (tone === "tie") return "var(--muted)";
    return "var(--ok)";
  };
  tbody.innerHTML = BENCH_DATA.map((b) => `
    <tr>
      <td><code>${esc(b.name)}</code></td>
      <td class="num"><strong>${b.eris.toFixed(4)}s</strong> ± ${b.sd.toFixed(4)} (${b.min.toFixed(4)}–${b.max.toFixed(4)})</td>
      <td class="num">${b.rust.toFixed(4)}s</td>
      <td class="num">${b.c.toFixed(4)}s</td>
      <td class="num" style="color: ${colorFor(b.tone)}; font-weight: 700;">${esc(b.vsRust)}</td>
      <td class="num">${esc(b.vsC)}</td>
      <td class="num">${esc(b.ct)}</td>
      <td class="num">${esc(b.size)}</td>
    </tr>
  `).join("");
}

function renderAuditNotes() {
  const el = document.getElementById("bench-audit-notes");
  if (!el) return;
  const cards = currentLang === "ja" ? [
    ["fib — 漸化式変換（呼び出し 20× 高速ではない）", "CLI 実行時引数（<code>args[0]</code>）で検証し定数畳み込みではないことを確認済み。<code>selfhost/codegen.ers:3140</code> の 1 段自己再帰インライン化＋LLVM CSE で <code>fib(n-2) + 2*fib(n-3) + fib(n-4)</code> へ変換され、呼び出し回数自体が <code>O(1.618^n) → O(1.466^n)</code> へ減少しています。"],
    ["sieve — Rust と誤差範囲で同等", "10 ラウンド合計で ErisScript <code>0.5088 ± 0.0242s</code> vs Rust <code>0.5133 ± 0.0229s</code>。分布が重なっているため Rust とは実質同等です（C 比 <code>1.22×</code>）。"],
    ["intloop — urem 高速経路 vs srem", "<code>objdump -d</code> で確認済み。<code>--release</code> では非負時に符号なし <code>urem</code>（<code>mul</code> 4 命令）へ分岐します（負値は <code>srem</code>）。Rust は符号補正付き <code>srem</code>（7 命令）。"],
    ["strings — 遅延分割ビュー", "<code>split(&quot;e&quot;)</code> が <code>FLAG_LAZY_SPLIT</code> による遅延ビューを使うため、全要素を <code>Vec&lt;&amp;str&gt;</code> に即時格納する Rust とは戦略が異なります（最終出力は一致）。"],
    ["structs — 条件を揃えると現在は低速", "前回のスカラー変数 10 個を Rust/C と同じ <code>Vec3[10]</code> 配列＋内側ループへ統一。現状 <code>0.8038s</code> vs Rust <code>0.3148s</code>（2.55× 低速）で、v1.3.2 以降の改善課題です。"],
    ["hello — 起動遅延と正確なサイズ", "数 ms の起動コストのみのため計算比較から分離。v1.3.0 / v1.3.1 実測は <code>strip</code> 後 <code>100,496 B (98.1 KB)</code>、非 strip <code>113,912 B (111.2 KB)</code> です（<code>90.2 KB</code> は v1.2.0 の記録）。"],
  ] : [
    ["fib — Recurrence transform (NOT 20× raw calls)", "Verified via runtime CLI arg (<code>args[0]</code>) and <code>objdump -d</code> — NOT constant-folded. 1-level pure self-recursion inlining (<code>selfhost/codegen.ers:3140</code>) + LLVM CSE rewrites it to <code>fib(n-2) + 2*fib(n-3) + fib(n-4)</code>, cutting call count from <code>O(1.618^n)</code> to <code>O(1.466^n)</code>."],
    ["sieve — Statistically tied with Rust", "10 rounds: ErisScript <code>0.5088 ± 0.0242s</code> vs Rust <code>0.5133 ± 0.0229s</code>. Distributions fully overlap (within noise); <code>1.22×</code> faster than C."],
    ["intloop — urem fast path vs srem", "Disassembly confirms <code>--release</code> branches to unsigned <code>urem</code> (4-op <code>mul</code> chain) when operands are non-negative (falling back to <code>srem</code> for negatives). Rust emits signed 7-op <code>srem</code>."],
    ["strings — Lazy split view strategy", "ErisScript's <code>split(&quot;e&quot;)</code> uses a lazy view (<code>FLAG_LAZY_SPLIT</code>), whereas Rust eagerly allocates a <code>Vec&lt;&amp;str&gt;</code>. Final outputs match identically."],
    ["structs — Honest gap (2.55× slower)", "Aligned from 10 scalar vars to an identical <code>Vec3[10]</code> array + inner loop. Currently <code>0.8038s</code> vs Rust <code>0.3148s</code> (C <code>0.1891s</code>) — tracked as an optimization target."],
    ["hello — Startup latency &amp; exact size", "Separated from compute benchmarks. Current v1.3.0 / v1.3.1 size is <code>100,496 B (98.1 KB)</code> stripped / <code>113,912 B (111.2 KB)</code> unstripped (<code>90.2 KB</code> was v1.2.0)."],
  ];
  el.innerHTML = cards.map(([h, p]) => `<article class="audit-card"><h3>${h}</h3><p>${p}</p></article>`).join("");
}

// ==================== Docs Rendering ====================
function renderDocs() {
  const sections = buildDocsSections(currentLang);
  const content = document.getElementById("docs-content");
  content.innerHTML = Object.entries(sections).map(([id, html]) =>
    `<section class="doc-section ${id === currentDoc ? "active" : ""}" data-doc-panel="${id}">${html}</section>`
  ).join("");
  document.querySelectorAll(".docs-nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.doc === currentDoc);
  });
}

// ==================== Registry Search & Modal ====================
function scoreMatch(pkg, q) {
  if (!q) return 1;
  const hayName = (pkg.name || "").toLowerCase();
  const hayDesc = (pkg.description || "").toLowerCase();
  const hayKw = (pkg.keywords || []).join(" ").toLowerCase();
  let score = 0;
  for (const term of q.split(/\s+/).filter(Boolean)) {
    if (hayName === term) score += 100;
    else if (hayName.startsWith(term)) score += 60;
    else if (hayName.includes(term)) score += 40;
    else if (hayKw.includes(term)) score += 25;
    else if (hayDesc.includes(term)) score += 15;
    else {
      let ti = 0;
      for (let i = 0; i < hayName.length && ti < term.length; i++) {
        if (hayName[i] === term[ti]) ti++;
      }
      if (ti === term.length) score += 5;
      else return 0;
    }
  }
  return score;
}

const modal = document.getElementById("detail-modal");
function openPkgModal(pkg) {
  document.getElementById("m-name").textContent = pkg.name;
  document.getElementById("m-latest").textContent = `v${pkg.latest}`;
  document.getElementById("m-desc").textContent = pkg.description || "";
  const cmd = `eris install ${pkg.name}`;
  document.getElementById("m-cmd").textContent = cmd;
  document.getElementById("m-meta").innerHTML =
    `License: <strong>${esc(pkg.license || "-")}</strong> · ` +
    `Authors: ${esc((pkg.authors || []).join(", ") || "-")} · ` +
    `<a href="${esc(pkg.repository || ORG_URL)}" target="_blank" rel="noreferrer">GitHub Repository</a>`;
  document.getElementById("m-keywords").innerHTML = (pkg.keywords || [])
    .map((k) => `<span class="tag">${esc(k)}</span>`).join("");
  const vers = Object.entries(pkg.versions || {}).sort((a, b) => b[0].localeCompare(a[0]));
  document.getElementById("m-versions").innerHTML = vers.length
    ? vers.map(([v, info]) => `<div class="ver-row"><code>${esc(v)}</code><span>${esc(info.tag || "")} · eris ${esc(info.eris || "")}</span></div>`).join("")
    : `<div class="ver-row"><code>${esc(pkg.latest)}</code><span>latest</span></div>`;
  const mCopy = document.getElementById("m-copy");
  mCopy.textContent = "Copy";
  mCopy.onclick = async () => {
    try { await navigator.clipboard.writeText(cmd); mCopy.textContent = "Copied!"; } catch {}
  };
  modal.showModal();
}

function renderRegistry(q = "") {
  const resultsEl = document.getElementById("reg-results");
  const emptyEl = document.getElementById("reg-empty");
  const countEl = document.getElementById("reg-count");
  const query = q.trim().toLowerCase();
  const filtered = registryItems
    .map((pkg) => ({ pkg, score: scoreMatch(pkg, query) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.pkg.name.localeCompare(b.pkg.name))
    .map((x) => x.pkg);

  countEl.textContent = `${filtered.length} package${filtered.length === 1 ? "" : "s"}`;
  if (filtered.length === 0) {
    resultsEl.innerHTML = "";
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;
  resultsEl.innerHTML = "";
  for (const pkg of filtered) {
    const card = document.createElement("article");
    card.className = "pkg-card";
    card.innerHTML = `
      <div class="pkg-card-top">
        <span class="pkg-title">${esc(pkg.name)}</span>
        <span class="version-badge">v${esc(pkg.latest)}</span>
      </div>
      <p class="pkg-desc">${esc(pkg.description)}</p>
      <div class="tag-row">${(pkg.keywords || []).slice(0, 4).map((k) => `<span class="tag">${esc(k)}</span>`).join("")}</div>
      <div class="pkg-foot"><span>${esc(pkg.license || "")}</span><code>eris install ${esc(pkg.name)}</code></div>
    `;
    card.addEventListener("click", () => openPkgModal(pkg));
    resultsEl.appendChild(card);
  }
}

async function loadRegistry() {
  const badge = document.getElementById("reg-source");
  // Prefer local data/search.json first for instant paint, then refresh from live GitHub raw if available.
  try {
    const localRes = await fetch("data/search.json");
    if (localRes.ok) {
      const localData = await localRes.json();
      registryItems = localData.items || [];
      badge.textContent = `snapshot · ${registryItems.length} pkg`;
      renderRegistry(document.getElementById("reg-search").value);
    }
  } catch {}

  try {
    const res = await fetch(REGISTRY_RAW_SEARCH, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      registryItems = data.items || [];
      badge.textContent = `live · eris-registry`;
      renderRegistry(document.getElementById("reg-search").value);
      return;
    }
  } catch {}

  try {
    const res2 = await fetch(REGISTRY_RAW_INDEX, { cache: "no-store" });
    if (res2.ok) {
      const data2 = await res2.json();
      registryItems = data2.packages || [];
      badge.textContent = `live · index.json`;
      renderRegistry(document.getElementById("reg-search").value);
      return;
    }
  } catch {}

  if (!badge.textContent.startsWith("snapshot")) {
    badge.textContent = "offline snapshot";
    renderRegistry("");
  }
}

// ==================== i18n & Theme ====================
function applyLang(lang) {
  currentLang = lang === "en" ? "en" : "ja";
  localStorage.setItem("eris_lang", currentLang);
  document.documentElement.lang = currentLang;
  document.getElementById("lang-toggle").textContent = currentLang === "ja" ? "EN" : "日本語";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    const val = I18N[currentLang][key];
    if (val !== undefined) el.innerHTML = val;
  });
  document.getElementById("reg-search").placeholder = t("reg.searchPlaceholder");
  renderDocs();
  renderBenchBars("home-bench-bars");
  renderBenchBars("full-bench-bars");
  renderAuditNotes();
}

function applyTheme(theme) {
  const mode = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = mode;
  localStorage.setItem("eris_theme", mode);
  document.getElementById("theme-toggle").textContent = mode === "dark" ? "☀" : "☾";
}

// ==================== SPA Routing ====================
const VALID_ROUTES = new Set(["home", "docs", "registry", "examples", "benchmarks"]);

function navigateFromHash() {
  const raw = (location.hash || "#home").replace(/^#\/?/, "");
  const [routeRaw, sub] = raw.split("/");
  const route = VALID_ROUTES.has(routeRaw) ? routeRaw : "home";
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${route}`));
  document.querySelectorAll("[data-route]").forEach((a) => {
    if (a.classList.contains("nav-link")) {
      a.classList.toggle("active", a.dataset.route === route);
    }
  });
  if (route === "docs" && sub) {
    currentDoc = sub;
    renderDocs();
  }
  document.getElementById("mobile-nav").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "instant" });
}

// ==================== Wiring ====================
initCodeBlocks();
renderBenchTable();
applyTheme(localStorage.getItem("eris_theme") || "dark");
applyLang(currentLang);
navigateFromHash();
loadRegistry();

window.addEventListener("hashchange", navigateFromHash);

document.getElementById("lang-toggle").addEventListener("click", () => {
  applyLang(currentLang === "ja" ? "en" : "ja");
});

document.getElementById("theme-toggle").addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

document.getElementById("menu-toggle").addEventListener("click", () => {
  document.getElementById("mobile-nav").classList.toggle("open");
});

document.querySelectorAll(".docs-nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentDoc = btn.dataset.doc;
    history.replaceState(null, "", `#docs/${currentDoc}`);
    renderDocs();
  });
});

document.querySelectorAll("[data-code-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const grp = btn.dataset.codeGroup;
    const tab = btn.dataset.codeTab;
    document.querySelectorAll(`[data-code-tab][data-code-group="${grp}"]`).forEach((b) => {
      b.classList.toggle("active", b.dataset.codeTab === tab);
    });
    document.querySelectorAll(`[data-code-panel][data-code-group="${grp}"]`).forEach((p) => {
      p.hidden = p.dataset.codePanel !== tab;
    });
  });
});

document.querySelectorAll(".copy-mini").forEach((btn) => {
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy || "");
      const old = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(() => { btn.textContent = old; }, 1200);
    } catch {}
  });
});

document.getElementById("reg-search").addEventListener("input", (e) => renderRegistry(e.target.value));
document.getElementById("m-close").addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

const lightbox = document.getElementById("lightbox");
["home-wgpu-frame", "ex-wgpu-frame"].forEach((id) => {
  const frame = document.getElementById(id);
  if (!frame) return;
  const open = () => lightbox.showModal();
  frame.addEventListener("click", open);
  frame.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
});
lightbox.addEventListener("click", () => lightbox.close());
