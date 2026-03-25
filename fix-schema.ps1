$file = "C:\Users\user\Desktop\Yeni klasör\vortex\apps\api\prisma\schema.prisma"
$content = Get-Content $file -Raw

# Fix boolean defaults that were incorrectly quoted
$content = $content -replace '@default\("false"\)', '@default(false)'
$content = $content -replace '@default\("true"\)', '@default(true)'

# Fix remaining unquoted enum string defaults (UPPERCASE_WORDS not yet quoted)
$content = $content -replace '@default\(([A-Z][A-Z0-9_]+)\)', '@default("$1")'

[System.IO.File]::WriteAllText($file, $content, [System.Text.Encoding]::UTF8)
Write-Host "Schema fixed successfully"
