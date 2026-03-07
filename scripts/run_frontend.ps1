param(
  [int]$Port = 8080
)

Write-Host "Starting UrbanPulse frontend on http://localhost:$Port"
python -m http.server $Port --directory frontend
