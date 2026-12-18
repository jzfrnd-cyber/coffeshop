# Build & Verifikasi Otomatis PWA Bundel - Roast & Brew / Lorvyn Universal Engine
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$node = "$env:LOCALAPPDATA\Programs\nodejs\node.exe"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

Write-Host "1. Membaca berkas inti (index.html, css.html, js.html)..."
$idx = [System.IO.File]::ReadAllText("$root\index.html", [System.Text.Encoding]::UTF8)
$css = [System.IO.File]::ReadAllText("$root\css.html", [System.Text.Encoding]::UTF8)
$js  = [System.IO.File]::ReadAllText("$root\js.html", [System.Text.Encoding]::UTF8)

$pwaHeadInjection = @"
<meta name="mobile-web-app-capable" content="yes">
  <link rel="manifest" href="/manifest.json">
  <link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png">
  <link rel="apple-touch-icon" sizes="192x192" href="/icons/icon-192.png">
  <script src="/client-config.js"></script>
  <script src="/app-config.js"></script>
  <script>
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('/sw.js').catch(function () {});
      });
    }
  </script>
"@

$out = $idx.Replace('<meta name="mobile-web-app-capable" content="yes">', $pwaHeadInjection)
$out = $out.Replace('href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Oswald:wght@500;600&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">', 'href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Oswald:wght@500;600&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media=''all''">')
$out = $out.Replace("<?!= include('css'); ?>", $css)
$out = $out.Replace("<?!= include('js'); ?>", $js)
$oldBody = '<body data-initial-promo="<?!= (typeof INITIAL_PROMO !== ''undefined'' ? INITIAL_PROMO : '''') ?>" data-initial-ref="<?!= (typeof INITIAL_REF !== ''undefined'' ? INITIAL_REF : '''') ?>" data-initial-menu="<?!= (typeof INITIAL_MENU !== ''undefined'' ? INITIAL_MENU : '''') ?>">'
$newBody = '<body data-initial-promo="" data-initial-ref="" data-initial-menu="">'
$out = $out.Replace($oldBody, $newBody)
$out = $out.Replace('<?= initialPage ?>', '')
$out = $out.Replace('<?= initialMenuId ?>', '')
$out = $out.Replace('<?= initialTrackId ?>', '')
$out = $out.Replace('loadInitialStorefront(false);', "window.addEventListener('load', function () { loadInitialStorefront(false); });")

[System.IO.File]::WriteAllText("$root\pwa\index.html", $out, $utf8NoBom)
Write-Host "   -> pwa/index.html berhasil dirakit."

if (-not (Test-Path $node)) {
  throw "Node.js tidak ditemukan di $node"
}

Write-Host "2. Memeriksa sintaksis js.html, code.gs, setup.gs, sw.js, client-config.js, app-config.js..."
$jsClean = [regex]::Replace($js, '^\s*<script[^>]*>\s*', '')
$jsClean = [regex]::Replace($jsClean, '\s*</script>\s*$', '')
$tmpJs    = Join-Path $env:TEMP "chk_js_$([guid]::NewGuid().ToString('N')).js"
$tmpCode  = Join-Path $env:TEMP "chk_code_$([guid]::NewGuid().ToString('N')).js"
$tmpSetup = Join-Path $env:TEMP "chk_setup_$([guid]::NewGuid().ToString('N')).js"

[System.IO.File]::WriteAllText($tmpJs, $jsClean, $utf8NoBom)
Copy-Item "$root\code.gs" $tmpCode -Force
Copy-Item "$root\setup.gs" $tmpSetup -Force

& $node --check $tmpJs; if ($LASTEXITCODE -ne 0) { throw "Syntax error js.html" }
& $node --check $tmpCode; if ($LASTEXITCODE -ne 0) { throw "Syntax error code.gs" }
& $node --check $tmpSetup; if ($LASTEXITCODE -ne 0) { throw "Syntax error setup.gs" }
& $node --check "$root\pwa\sw.js"; if ($LASTEXITCODE -ne 0) { throw "Syntax error pwa/sw.js" }
& $node --check "$root\pwa\client-config.js"; if ($LASTEXITCODE -ne 0) { throw "Syntax error pwa/client-config.js" }
& $node --check "$root\pwa\app-config.js"; if ($LASTEXITCODE -ne 0) { throw "Syntax error pwa/app-config.js" }
Remove-Item $tmpJs, $tmpCode, $tmpSetup -Force -ErrorAction SilentlyContinue

$pwaText = [System.IO.File]::ReadAllText("$root\pwa\index.html", [System.Text.Encoding]::UTF8)
$rawTags = ([regex]::Matches($pwaText, '<\?[!=]')).Count
if ($rawTags -gt 0) { throw "Masih ada tag scriptlet GAS belum terganti ($rawTags)" }
if ($js -match '`') { throw "Ditemukan backtick pada js.html!" }
if ($js -match '\b(alert|confirm|prompt)\s*\(') { throw "Ditemukan alert/confirm/prompt pada js.html!" }

$sizeKB = [math]::Round((Get-Item "$root\pwa\index.html").Length / 1024, 2)
Write-Host "SUKSES! pwa/index.html ($sizeKB KB) & seluruh file lulus pengecekan sintaksis."
