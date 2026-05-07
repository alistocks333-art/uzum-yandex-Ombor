$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodeDir = Join-Path $root ".runtime\\node-v22.22.2-win-x64"
$node = Join-Path $nodeDir "node.exe"
$npm = Join-Path $nodeDir "npm.cmd"

if (!(Test-Path $node) -or !(Test-Path $npm)) {
  Write-Host "Local Node runtime topilmadi. Avval runtime yuklash kerak." -ForegroundColor Red
  exit 1
}

Push-Location $root
& $npm install
& $node "src/setup.js"
Pop-Location
