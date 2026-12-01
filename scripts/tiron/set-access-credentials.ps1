# Stores the Cloudflare Access Service Token pair in Windows Credential Manager.
# The Client Secret is entered as SecureString and is never written to a file or printed.

$ErrorActionPreference = "Stop"

$credentialSource = @'
using System;
using System.Runtime.InteropServices;

public static class DidiDashCredentialWriter {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  public struct CREDENTIAL {
    public UInt32 Flags;
    public UInt32 Type;
    public string TargetName;
    public string Comment;
    public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;
    public UInt32 CredentialBlobSize;
    public IntPtr CredentialBlob;
    public UInt32 Persist;
    public UInt32 AttributeCount;
    public IntPtr Attributes;
    public string TargetAlias;
    public string UserName;
  }

  [DllImport("Advapi32.dll", EntryPoint = "CredWriteW", CharSet = CharSet.Unicode, SetLastError = true)]
  public static extern bool CredWrite(ref CREDENTIAL credential, UInt32 flags);

  public static void Write(string target, byte[] blob) {
    if (blob == null || blob.Length == 0 || blob.Length > 2560)
      throw new ArgumentException("Credential value length is invalid");
    IntPtr buffer = Marshal.AllocHGlobal(blob.Length);
    try {
      Marshal.Copy(blob, 0, buffer, blob.Length);
      CREDENTIAL credential = new CREDENTIAL {
        Flags = 0,
        Type = 1,
        TargetName = target,
        Comment = "Didi Dash Cloudflare Access service credential",
        CredentialBlobSize = (UInt32)blob.Length,
        CredentialBlob = buffer,
        Persist = 2,
        AttributeCount = 0,
        Attributes = IntPtr.Zero,
        TargetAlias = null,
        UserName = "Cloudflare Access"
      };
      if (!CredWrite(ref credential, 0))
        throw new Exception("Credential Manager write failed: " + Marshal.GetLastWin32Error());
    } finally {
      Marshal.FreeHGlobal(buffer);
    }
  }
}
'@

Add-Type -TypeDefinition $credentialSource -Language CSharp

$clientId = Read-Host "Cloudflare Access Service Token Client ID"
if ([string]::IsNullOrWhiteSpace($clientId)) { throw "Client ID is required." }

$secureSecret = Read-Host "Cloudflare Access Service Token Client Secret" -AsSecureString
if ($secureSecret.Length -lt 16) { throw "Client Secret length is invalid." }

$idBytes = [Text.Encoding]::UTF8.GetBytes($clientId.Trim())
$secretBstr = [IntPtr]::Zero
$secretBytes = $null
$secretChars = $null
try {
  $secretBstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureSecret)
  $length = [Runtime.InteropServices.Marshal]::ReadInt32($secretBstr, -4) / 2
  $secretChars = New-Object char[] $length
  for ($i = 0; $i -lt $length; $i++) {
    $secretChars[$i] = [char][uint16][Runtime.InteropServices.Marshal]::ReadInt16($secretBstr, $i * 2)
  }
  $secretBytes = [Text.Encoding]::UTF8.GetBytes($secretChars)

  [DidiDashCredentialWriter]::Write("didi-dash/CF_ACCESS_CLIENT_ID", $idBytes)
  [DidiDashCredentialWriter]::Write("didi-dash/CF_ACCESS_CLIENT_SECRET", $secretBytes)
  Write-Output "Cloudflare Access service credentials stored in Windows Credential Manager."
} finally {
  if ($null -ne $secretChars) { [Array]::Clear($secretChars, 0, $secretChars.Length) }
  if ($null -ne $secretBytes) { [Array]::Clear($secretBytes, 0, $secretBytes.Length) }
  [Array]::Clear($idBytes, 0, $idBytes.Length)
  if ($secretBstr -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($secretBstr)
  }
  $secureSecret.Dispose()
  $clientId = $null
}
