param(
    [string]$OutputPath
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$repoRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$rootName = Split-Path $repoRoot -Leaf
if (-not $OutputPath) {
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss-fff'
    $OutputPath = Join-Path $repoRoot ".local/archives/$rootName-source-$stamp.zip"
}
$archivePath = [System.IO.Path]::GetFullPath($OutputPath)
if ([System.IO.Path]::GetExtension($archivePath) -ne '.zip') {
    throw 'OutputPath must end in .zip.'
}
if (Test-Path -LiteralPath $archivePath) {
    throw 'The output file already exists. Choose another filename.'
}

# Match at every depth, and prune excluded directories before enumerating them.
$excludedDirectories = @(
    '.git', '.hg', '.svn', 'node_modules', '.next', '.cache', '.local',
    '.pnpm-store', '.turbo', '.vercel', 'coverage', 'out', 'dist', 'build',
    '.idea', '.vscode', '.agents', '.codex', '.aws', '.ssh', '__pycache__'
)
$excludedFiles = @('.DS_Store', 'Thumbs.db', 'desktop.ini', '.eslintcache', '.stylelintcache')
$excludedPatterns = @(
    '*.log', '*.log.*', '*.tsbuildinfo', '*.tmp', '*.temp', '*.bak', '*.swp', '*.swo',
    '*~', '*.zip', '*.7z', '*.tar', '*.gz', '*.pem', '*.key', '*.p12', '*.pfx',
    '*service-account*.json', '*serviceAccount*.json', '*firebase-adminsdk*.json',
    'credentials.json', 'application_default_credentials.json'
)
$script:packagedFiles = 0

function Add-SourceDirectory([System.IO.DirectoryInfo]$Directory) {
    foreach ($item in ($Directory.EnumerateFileSystemInfos() | Sort-Object Name)) {
        # Do not follow symlinks/junctions into dependencies or outside the repo.
        if (($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) { continue }
        if (($item.Attributes -band [System.IO.FileAttributes]::Directory) -ne 0) {
            if ($item.Name -in $excludedDirectories) { continue }
            Add-SourceDirectory $item
            continue
        }
        if ($item.Name -like '.env*' -and $item.Name -ne '.env.example') { continue }
        if ($item.Name -in $excludedFiles) { continue }
        $excluded = $false
        foreach ($pattern in $excludedPatterns) {
            if ($item.Name -like $pattern) { $excluded = $true; break }
        }
        if ($excluded -or $item.FullName -eq $archivePath) { continue }
        $relative = $item.FullName.Substring($repoRoot.Length + 1).Replace('\', '/')
        $entryName = "$rootName/$relative"
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
            $archive, $item.FullName, $entryName, [System.IO.Compression.CompressionLevel]::Optimal
        ) | Out-Null
        $script:packagedFiles++
    }
}

$archive = $null
$stream = $null
$created = $false
try {
    [System.IO.Directory]::CreateDirectory((Split-Path $archivePath -Parent)) | Out-Null
    $stream = [System.IO.File]::Open($archivePath, [System.IO.FileMode]::CreateNew)
    $created = $true
    $archive = [System.IO.Compression.ZipArchive]::new($stream, [System.IO.Compression.ZipArchiveMode]::Create)
    Add-SourceDirectory ([System.IO.DirectoryInfo]::new($repoRoot))
    $archive.Dispose()
    $stream.Dispose()
    $sizeMB = [Math]::Round((Get-Item -LiteralPath $archivePath).Length / 1MB, 2)
    Write-Output "Created $archivePath"
    Write-Output "$script:packagedFiles files; $sizeMB MB. Safe .env.example templates included."
} catch {
    if ($archive) { $archive.Dispose() }
    if ($stream) { $stream.Dispose() }
    if ($created) { Remove-Item -LiteralPath $archivePath -Force }
    throw
}
