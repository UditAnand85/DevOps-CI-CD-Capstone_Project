$ErrorActionPreference='Stop'
$src='C:\Users\Udit Anand\Downloads\final report devops capstone (1) (1).docx';$out=Join-Path (Get-Location) '.tmp-report\latest-user.pdf';$log=Join-Path (Get-Location) '.tmp-report\render-latest.log';$w=$null;$d=$null
try{$w=New-Object -ComObject Word.Application;$w.Visible=$false;$w.DisplayAlerts=0;$d=$w.Documents.Open($src,$false,$true);$d.ExportAsFixedFormat($out,17);"PAGES=$($d.ComputeStatistics(2)) PDF=$out" | Set-Content $log} catch { $_ | Out-String | Set-Content $log } finally {if($d){$d.Close(0)};if($w){$w.Quit()}}
