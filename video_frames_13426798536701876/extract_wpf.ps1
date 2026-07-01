$ErrorActionPreference='Stop'
Add-Type -AssemblyName PresentationCore,WindowsBase
$videoPath = 'C:\Users\Administrator\Desktop\13426798536701876.mp4'
$outDir = 'C:\Users\Administrator\Documents\深入了解\video_frames_13426798536701876'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$player = New-Object System.Windows.Media.MediaPlayer
$player.ScrubbingEnabled = $true
$opened = $false
$failed = $null
$duration = $null
$player.add_MediaOpened({ $script:opened = $true; $script:duration = $player.NaturalDuration.TimeSpan })
$player.add_MediaFailed({ param($s,$e) $script:failed = $e.ErrorException.Message })
$player.Open([Uri]$videoPath)
$sw = [Diagnostics.Stopwatch]::StartNew()
while(-not $opened -and -not $failed -and $sw.Elapsed.TotalSeconds -lt 15){
  [System.Windows.Threading.Dispatcher]::CurrentDispatcher.Invoke([Action]{}, [System.Windows.Threading.DispatcherPriority]::Background)
  Start-Sleep -Milliseconds 100
}
if($failed){ throw "Media failed: $failed" }
if(-not $opened){ throw 'Media did not open after dispatcher wait' }
$w = [Math]::Max(1, $player.NaturalVideoWidth)
$h = [Math]::Max(1, $player.NaturalVideoHeight)
$dur = $duration.TotalSeconds
$times = @(); for($i=0; $i -lt 12; $i++){ $times += ($dur * $i / 11) }
$result = @()
foreach($t in $times){
  $player.Position = [TimeSpan]::FromSeconds($t)
  $player.Play(); Start-Sleep -Milliseconds 250; $player.Pause(); Start-Sleep -Milliseconds 250
  [System.Windows.Threading.Dispatcher]::CurrentDispatcher.Invoke([Action]{}, [System.Windows.Threading.DispatcherPriority]::Background)
  $drawing = New-Object System.Windows.Media.DrawingVisual
  $ctx = $drawing.RenderOpen()
  $rect = New-Object System.Windows.Rect(0,0,$w,$h)
  $ctx.DrawVideo($player, $rect)
  $ctx.Close()
  $bmp = New-Object System.Windows.Media.Imaging.RenderTargetBitmap($w,$h,96,96,[System.Windows.Media.PixelFormats]::Pbgra32)
  $bmp.Render($drawing)
  $encoder = New-Object System.Windows.Media.Imaging.JpegBitmapEncoder
  $encoder.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($bmp))
  $file = Join-Path $outDir (('frame_{0:00}_{1:0000}s.jpg' -f $result.Count, [int]$t))
  $fs = [IO.File]::Open($file, [IO.FileMode]::Create)
  $encoder.Save($fs); $fs.Close()
  $result += [pscustomobject]@{ t=[math]::Round($t,2); path=$file }
}
$player.Close()
[pscustomobject]@{ ok=$true; duration_sec=[math]::Round($dur,2); width=$w; height=$h; frames=$result } | ConvertTo-Json -Depth 5
