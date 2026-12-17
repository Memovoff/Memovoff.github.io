# Pushes the current branch to GitHub using the token stored in Windows Credential Manager.
# Usage: .\scripts\push.ps1  (or: powershell -ExecutionPolicy Bypass -File scripts\push.ps1)
$ErrorActionPreference = "Continue"
$ProgressPreference = "SilentlyContinue"

Set-Location (Split-Path $PSScriptRoot -Parent)

$remote = "https://github.com/Memovoff/Memovoff.github.io.git"
$target = "gh:github.com:Memovoff"

Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class PlanetariumCred {
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)]
  public struct CREDENTIAL {
    public int Flags;
    public int Type;
    public string TargetName;
    public string Comment;
    public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;
    public int CredentialBlobSize;
    public IntPtr CredentialBlob;
    public int Persist;
    public int AttributeCount;
    public IntPtr Attributes;
    public string TargetAlias;
    public string UserName;
  }
  [DllImport("advapi32", CharSet=CharSet.Unicode, SetLastError=true)]
  public static extern bool CredRead(string target, int type, int reservedFlag, out IntPtr credential);
  [DllImport("advapi32")] public static extern void CredFree(IntPtr cred);
}
"@ -ErrorAction SilentlyContinue

$token = $null
$ptr = [IntPtr]::Zero
if ([PlanetariumCred]::CredRead($target, 1, 0, [ref]$ptr)) {
  $c = [Runtime.InteropServices.Marshal]::PtrToStructure($ptr, [type][PlanetariumCred+CREDENTIAL])
  $raw = New-Object byte[] $c.CredentialBlobSize
  [Runtime.InteropServices.Marshal]::Copy($c.CredentialBlob, $raw, 0, $c.CredentialBlobSize)
  [PlanetariumCred]::CredFree($ptr)
  $token = [System.Text.Encoding]::UTF8.GetString($raw).Trim()
}

if ($token) {
  $out = & git -c credential.helper= push "https://x-access-token:$token@github.com/Memovoff/Memovoff.github.io.git" HEAD:main 2>&1
  $code = $LASTEXITCODE
  $token = $null
} else {
  Write-Host "Stored token not found, trying plain git push..." -ForegroundColor Yellow
  $out = & git push origin HEAD:main 2>&1
  $code = $LASTEXITCODE
}

$out | Where-Object { "$_" -notmatch "x-access-token|gho_|ghp_" } | ForEach-Object { Write-Host "$_" }

if ($code -ne 0) {
  Write-Host "Push failed (exit code $code). Check repository access." -ForegroundColor Red
  exit $code
}

Write-Host "Done. Deploy status: https://github.com/Memovoff/Memovoff.github.io/actions" -ForegroundColor Green
