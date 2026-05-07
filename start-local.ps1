$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodeDir = Join-Path $root ".runtime\\node-v22.22.2-win-x64"
$node = Join-Path $nodeDir "node.exe"

if (!(Test-Path $node)) {
  Write-Host "Local Node runtime topilmadi." -ForegroundColor Red
  exit 1
}

Push-Location $root
Start-Process -FilePath $node -ArgumentList "src/server.js" -WorkingDirectory $root -WindowStyle Hidden
Pop-Location

Write-Host "Backend started on http://localhost:4000" -ForegroundColor Green
