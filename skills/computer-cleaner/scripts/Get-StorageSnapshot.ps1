# Read-only Windows volume inventory; output is suitable for an agent.
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$volumes = Get-CimInstance -ClassName Win32_LogicalDisk -Filter "DriveType = 3" |
    Select-Object DeviceID, FileSystem, @{Name='total_bytes';Expression={[int64]$_.Size}}, @{Name='free_bytes';Expression={[int64]$_.FreeSpace}}
ConvertTo-Json -InputObject @($volumes) -Depth 3

