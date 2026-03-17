# Start a simple Python HTTP server and open the default browser
param(
  [int]$Port = 8000
)
if (-not (Test-Path -Path .\index.html)){
  Write-Host "index.html not found in $(Get-Location)" -ForegroundColor Yellow; exit 1
}
Start-Process -FilePath "python" -ArgumentList "-m","http.server","$Port"
Start-Sleep -Seconds 1
Start-Process "http://127.0.0.1:$Port"
