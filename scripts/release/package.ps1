param([Parameter(Mandatory)][string]$OutputZip)
$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$dist = Join-Path $projectRoot 'dist'
if (!(Test-Path -LiteralPath (Join-Path $dist 'index.html'))) { throw 'Run npm run build first.' }
$destination = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputZip)
if (Test-Path -LiteralPath $destination) { throw "Output already exists: $destination" }
$tempRoot = [IO.Path]::GetFullPath([IO.Path]::GetTempPath())
$staging = Join-Path $tempRoot ('dev-toolbox-release-' + [Guid]::NewGuid().ToString('N'))
[IO.Directory]::CreateDirectory($staging) | Out-Null
try {
    Copy-Item -LiteralPath $dist -Destination (Join-Path $staging 'web') -Recurse
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'START-HERE.txt') -Destination $staging
    $compiler = Join-Path $env:WINDIR 'Microsoft.NET/Framework/v4.0.30319/csc.exe'
    $executable = Join-Path $staging 'DevToolbox.exe'
    & $compiler /nologo /optimize+ /platform:anycpu "/out:$executable" (Join-Path $PSScriptRoot 'DevToolbox.cs')
    if ($LASTEXITCODE -ne 0) { throw 'Failed to compile Windows launcher.' }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [IO.Compression.ZipFile]::CreateFromDirectory($staging, $destination)
} finally {
    $resolvedStage = (Resolve-Path -LiteralPath $staging).Path
    if ([IO.Path]::GetDirectoryName($resolvedStage) -eq $tempRoot.TrimEnd('\') -and [IO.Path]::GetFileName($resolvedStage) -match '^dev-toolbox-release-[a-f0-9]{32}$') {
        Remove-Item -LiteralPath $resolvedStage -Recurse -Force
    }
}
