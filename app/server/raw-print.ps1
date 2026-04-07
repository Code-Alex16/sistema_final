param(
    [string]$PrinterName,
    [string]$FilePath
)

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

public struct DOCINFOA {
    [MarshalAs(UnmanagedType.LPStr)] public string pDocName;
    [MarshalAs(UnmanagedType.LPStr)] public string pOutputFile;
    [MarshalAs(UnmanagedType.LPStr)] public string pDataType;
}

public class RawPrint {
    [DllImport("winspool.drv", SetLastError=true, CharSet=CharSet.Ansi)]
    public static extern bool OpenPrinter(string pPrinterName, out IntPtr phPrinter, IntPtr pDefault);

    [DllImport("winspool.drv", SetLastError=true)]
    public static extern bool ClosePrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", SetLastError=true, CharSet=CharSet.Ansi)]
    public static extern int StartDocPrinter(IntPtr hPrinter, int Level, ref DOCINFOA pDocInfo);

    [DllImport("winspool.drv", SetLastError=true)]
    public static extern bool EndDocPrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", SetLastError=true)]
    public static extern bool StartPagePrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", SetLastError=true)]
    public static extern bool EndPagePrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", SetLastError=true)]
    public static extern bool WritePrinter(IntPtr hPrinter, byte[] pBytes, int dwCount, out int dwWritten);
}
'@

try {
    $bytes = [System.IO.File]::ReadAllBytes($FilePath)

    $hPrinter = [IntPtr]::Zero
    $opened = [RawPrint]::OpenPrinter($PrinterName, [ref]$hPrinter, [IntPtr]::Zero)
    if (-not $opened) {
        Write-Error "No se pudo abrir la impresora: $PrinterName"
        exit 1
    }

    $docInfo = New-Object DOCINFOA
    $docInfo.pDocName   = "Turno"
    $docInfo.pDataType  = "RAW"
    $docInfo.pOutputFile = $null

    $docId = [RawPrint]::StartDocPrinter($hPrinter, 1, [ref]$docInfo)
    if ($docId -le 0) {
        Write-Error "StartDocPrinter fallo"
        [RawPrint]::ClosePrinter($hPrinter) | Out-Null
        exit 1
    }

    [RawPrint]::StartPagePrinter($hPrinter) | Out-Null

    $written = 0
    $ok = [RawPrint]::WritePrinter($hPrinter, $bytes, $bytes.Length, [ref]$written)

    [RawPrint]::EndPagePrinter($hPrinter)  | Out-Null
    [RawPrint]::EndDocPrinter($hPrinter)   | Out-Null
    [RawPrint]::ClosePrinter($hPrinter)    | Out-Null

    if ($ok) {
        Write-Host "OK: $written bytes enviados a '$PrinterName'"
        exit 0
    } else {
        Write-Error "WritePrinter fallo"
        exit 1
    }
} catch {
    Write-Error "Excepcion: $_"
    exit 1
}
