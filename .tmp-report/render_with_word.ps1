$ErrorActionPreference = 'Stop'
$docxPath = (Resolve-Path '.tmp-report\report-draft.docx').Path
$pdfPath = Join-Path (Get-Location) '.tmp-report\report-draft.pdf'
$word = $null
$document = $null
try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $word.DisplayAlerts = 0
    $document = $word.Documents.Open($docxPath, $false, $true)
    foreach ($toc in $document.TablesOfContents) { $toc.Update() }
    foreach ($tof in $document.TablesOfFigures) { $tof.Update() }
    $document.Fields.Update() | Out-Null
    $document.ExportAsFixedFormat($pdfPath, 17)
    Write-Output "Pages: $($document.ComputeStatistics(2))"
    Write-Output "PDF: $pdfPath"
}
finally {
    if ($document -ne $null) { $document.Close(0) }
    if ($word -ne $null) { $word.Quit() }
}
