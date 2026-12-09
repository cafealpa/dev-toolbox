param([Parameter(Mandatory)][string]$OutputZip)
$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$portable = Join-Path $projectRoot 'dist-portable'
if (!(Test-Path -LiteralPath (Join-Path $portable 'DevToolbox.html'))) { throw 'Run npm run build:portable first.' }
$destination = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputZip)
if (Test-Path -LiteralPath $destination) { throw "Output already exists: $destination" }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory($portable, $destination)
