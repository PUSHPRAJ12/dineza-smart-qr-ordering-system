$ErrorActionPreference = 'Continue'
$tunnelFile = Join-Path $PSScriptRoot '.tunnel-url'

if (Test-Path $tunnelFile) {
  Remove-Item $tunnelFile -Force -ErrorAction SilentlyContinue
}

while ($true) {
  Write-Host "[Tunnel] Starting persistent HTTPS tunnel (localhost.run -> 127.0.0.1:5000)..."
  & ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -o ServerAliveCountMax=3 -o ExitOnForwardFailure=yes -R 80:127.0.0.1:5000 nokey@localhost.run 2>&1 | ForEach-Object {
    $line = $_.ToString()
    Write-Host $line
    if ($line -match 'tunneled with tls termination,\s*(https://[a-z0-9.-]+\.lhr\.life)') {
      $url = $Matches[1]
      Set-Content -Path $tunnelFile -Value $url -NoNewline -Encoding UTF8
      Write-Host "[Tunnel] Live public QR URL synced: $url"
    }
  }
  if (Test-Path $tunnelFile) {
    Remove-Item $tunnelFile -Force -ErrorAction SilentlyContinue
  }
  Write-Host "[Tunnel] Reconnecting in 3 seconds..."
  Start-Sleep -Seconds 3
}
