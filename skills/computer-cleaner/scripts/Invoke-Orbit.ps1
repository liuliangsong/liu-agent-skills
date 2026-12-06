# Forward arguments unchanged. Python's entry point owns validation and mutations.
$ErrorActionPreference = 'Stop'
$entry = Join-Path $PSScriptRoot 'cleaner.py'
$launcher = Get-Command py.exe -ErrorAction SilentlyContinue
if ($launcher) {
    & $launcher.Source -3 $entry @args
} else {
    $interpreter = Get-Command python.exe -ErrorAction Stop
    & $interpreter.Source $entry @args
}
exit $LASTEXITCODE

