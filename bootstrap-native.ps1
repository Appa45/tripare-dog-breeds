$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$temp = Join-Path ([System.IO.Path]::GetTempPath()) ('tripare-'+[guid]::NewGuid())
New-Item -ItemType Directory $temp | Out-Null
Push-Location $temp
try {
 npx @react-native-community/cli@20 init TripareDogBreeds --version 0.84.1 --skip-install
 if ($LASTEXITCODE -ne 0) { throw 'Native template generation failed' }
 foreach ($folder in @('android','ios')) { if (Test-Path (Join-Path $root $folder)) { throw "$folder already exists; move it first" }; Copy-Item (Join-Path "TripareDogBreeds" $folder) $root -Recurse }
} finally { Pop-Location }
