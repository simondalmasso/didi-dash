param(
  [Parameter(Mandatory=$true)]
  [ValidateSet("preview","commit")]
  [string]$Mode,
  [Parameter(Mandatory=$true)]
  [string]$PayloadPath
)

$ErrorActionPreference = "Stop"
$credentialIdTarget = "didi-dash/CF_ACCESS_CLIENT_ID"
$credentialSecretTarget = "didi-dash/CF_ACCESS_CLIENT_SECRET"
$baseUrl = "https://didi-dash.simondalmasso44.workers.dev"

$credentialSource = @'
using System;
using System.Runtime.InteropServices;
using System.Text;

public static class DidiDashReadOnlyCredential {
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)]
  public struct CREDENTIAL {
    public UInt32 Flags;
    public UInt32 Type;
    [MarshalAs(UnmanagedType.LPWStr)] public string TargetName;
    [MarshalAs(UnmanagedType.LPWStr)] public string Comment;
    public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;
    public UInt32 CredentialBlobSize;
    public IntPtr CredentialBlob;
    public UInt32 Persist;
    public UInt32 AttributeCount;
    public IntPtr Attributes;
    [MarshalAs(UnmanagedType.LPWStr)] public string TargetAlias;
    [MarshalAs(UnmanagedType.LPWStr)] public string UserName;
  }

  [DllImport("Advapi32.dll", EntryPoint="CredReadW", CharSet=CharSet.Unicode, SetLastError=true)]
  public static extern bool CredRead(string target, UInt32 type, UInt32 reservedFlag, out IntPtr credential);

  [DllImport("Advapi32.dll", EntryPoint="CredFree")]
  public static extern void CredFree(IntPtr buffer);

  public static string ReadSecret(string target) {
    IntPtr p;
    if (!CredRead(target, 1, 0, out p)) {
      throw new Exception("CredRead failed: " + Marshal.GetLastWin32Error());
    }
    try {
      CREDENTIAL c = (CREDENTIAL)Marshal.PtrToStructure(p, typeof(CREDENTIAL));
      if (c.CredentialBlobSize == 0 || c.CredentialBlobSize > 2560) {
        throw new Exception("Credential blob size invalid");
      }
      byte[] b = new byte[(int)c.CredentialBlobSize];
      Marshal.Copy(c.CredentialBlob, b, 0, b.Length);
      return Encoding.UTF8.GetString(b);
    } finally {
      CredFree(p);
    }
  }
}
'@

Add-Type -TypeDefinition $credentialSource -Language CSharp

if (-not (Test-Path -LiteralPath $PayloadPath -PathType Leaf)) {
  throw "Payload file not found."
}

$payloadBytes = [IO.File]::ReadAllBytes($PayloadPath)
$payloadText = [Text.Encoding]::UTF8.GetString($payloadBytes)
$payloadSha = [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($payloadBytes)).Replace("-","").ToLowerInvariant()
$payload = $payloadText | ConvertFrom-Json

$collections = @("trips","rewards","fuel","sessions","withdrawals")
foreach ($name in $collections) {
  if ($null -eq $payload.$name -or $payload.$name -isnot [System.Array]) {
    throw "Invalid payload: missing array $name."
  }
}
if ($payload.truncated) {
  foreach ($name in $collections) {
    if ($payload.truncated.$name -eq $true) { throw "Refusing truncated payload." }
  }
}
$payloadCounts = @{}
foreach ($name in $collections) { $payloadCounts[$name] = $payload.$name.Count }
$total = ($payloadCounts.Values | Measure-Object -Sum).Sum
if ($total -lt 1 -or $total -gt 500) { throw "Payload total outside accepted range." }

$clientId = $null
$clientSecret = $null
$headers = $null
$response = $null
$responseBody = $null
$status = 0

try {
  $clientId = [DidiDashReadOnlyCredential]::ReadSecret($credentialIdTarget)
  $clientSecret = [DidiDashReadOnlyCredential]::ReadSecret($credentialSecretTarget)
  if ([string]::IsNullOrWhiteSpace($clientId) -or [string]::IsNullOrWhiteSpace($clientSecret)) {
    throw "Cloudflare Access service-token credentials are missing."
  }

  $headers = @{
    "CF-Access-Client-Id" = $clientId
    "CF-Access-Client-Secret" = $clientSecret
    "Cache-Control" = "no-store, no-cache"
    "Accept" = "application/json"
  }

  $uri = if ($Mode -eq "preview") { "$baseUrl/api/ingest?dry=1" } else { "$baseUrl/api/ingest" }
  try {
    $response = Invoke-WebRequest -UseBasicParsing -Method Post -Uri $uri -Headers $headers -ContentType "application/json; charset=utf-8" -Body $payloadText -TimeoutSec 90
    $status = [int]$response.StatusCode
    $responseBody = [string]$response.Content
  } catch {
    $httpResponse = $_.Exception.Response
    if ($null -eq $httpResponse) { throw "HTTP transport failure: $($_.Exception.GetType().Name)" }
    $status = [int]$httpResponse.StatusCode
    $reader = New-Object System.IO.StreamReader($httpResponse.GetResponseStream())
    try { $responseBody = $reader.ReadToEnd() } finally { $reader.Dispose() }
  }

  $result = $null
  if (-not [string]::IsNullOrWhiteSpace($responseBody)) {
    try { $result = $responseBody | ConvertFrom-Json } catch { $result = $null }
  }

  $summary = [ordered]@{
    mode = $Mode
    http_status = $status
    payload_sha256 = $payloadSha
    payload_counts = $payloadCounts
    payload_total = $total
    ok = if ($null -ne $result) { $result.ok } else { $false }
    dry_run = if ($null -ne $result) { $result.dry_run } else { $null }
    received = if ($null -ne $result) { $result.received } else { $null }
    inserted = if ($null -ne $result) { $result.inserted } else { $null }
    updated = if ($null -ne $result) { $result.updated } else { $null }
    duplicates = if ($null -ne $result) { $result.duplicates } else { $null }
    ambiguous = if ($null -ne $result) { $result.ambiguous } else { $null }
    trips = if ($null -ne $result) { $result.trips } else { $null }
    fuel = if ($null -ne $result) { $result.fuel } else { $null }
    by_day = if ($null -ne $result) { $result.by_day } else { $null }
    error = if ($null -ne $result -and $result.error) { $result.error } else { $null }
    credential = "Cloudflare Access service-token pair read from Windows Credential Manager in process memory; values not emitted or persisted"
  }

  $summary | ConvertTo-Json -Depth 16
  if ($status -lt 200 -or $status -ge 300 -or $null -eq $result -or $result.ok -ne $true) {
    exit 2
  }
} finally {
  if ($null -ne $headers) { $headers.Remove("CF-Access-Client-Id"); $headers.Remove("CF-Access-Client-Secret") }
  $headers = $null
  $response = $null
  $responseBody = $null
  $clientId = $null
$clientSecret = $null
}
