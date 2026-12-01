param(
  [string]$CapitolVideo,
  [string]$CapitolPhoto,
  [string]$CrmScreenshot
)

$ErrorActionPreference = "Stop"
$siteRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$assetDir = Join-Path $siteRoot "dist/assets"
if (-not $CapitolVideo) { $CapitolVideo = Join-Path $assetDir "capitol-flag-pexels.mp4" }
if (-not (Test-Path -LiteralPath $CapitolVideo)) { throw "Capitol video was not found: $CapitolVideo" }
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) { throw "FFmpeg is required on PATH." }

$scrollVideo = Join-Path $assetDir "capitol-scroll.mp4"
& ffmpeg -y -hide_banner -loglevel error -i $CapitolVideo -t 12 -vf "fps=24,scale=1280:720:flags=lanczos" -an -c:v libx264 -preset medium -crf 24 -pix_fmt yuv420p -g 12 -keyint_min 12 -sc_threshold 0 -movflags +faststart $scrollVideo
if ($LASTEXITCODE -ne 0) { throw "Capitol video processing failed." }

$poster = Join-Path $assetDir "capitol-reference.webp"
if ($CapitolPhoto) {
  if (-not (Test-Path -LiteralPath $CapitolPhoto)) { throw "Capitol photo was not found: $CapitolPhoto" }
  & ffmpeg -y -hide_banner -loglevel error -i $CapitolPhoto -frames:v 1 -c:v libwebp -quality 88 $poster
} elseif (-not (Test-Path -LiteralPath $poster)) {
  & ffmpeg -y -hide_banner -loglevel error -i $scrollVideo -frames:v 1 -c:v libwebp -quality 88 $poster
}
if ($LASTEXITCODE -ne 0) { throw "Capitol poster processing failed." }

if ($CrmScreenshot) {
  if (-not (Test-Path -LiteralPath $CrmScreenshot)) { throw "CRM screenshot was not found: $CrmScreenshot" }
  # The source screenshot is 1387 x 724. Only its original 274 px navigation
  # sidebar is retained; all records and the user profile are outside the crop.
  & ffmpeg -y -hide_banner -loglevel error -i $CrmScreenshot -vf "crop=274:724:0:0" -frames:v 1 -c:v libwebp -quality 90 (Join-Path $assetDir "crm-sidebar-sanitized.webp")
  if ($LASTEXITCODE -ne 0) { throw "CRM sidebar sanitization failed." }
}

$manifest = [ordered]@{
  capitolVideo = [ordered]@{
    file = "capitol-scroll.mp4"
    source = "Pexels video 6854091, General Marketing Service"
    durationSeconds = 12
    resolution = "1280x720"
    frameRate = 24
    sizeBytes = (Get-Item -LiteralPath $scrollVideo).Length
    treatment = "Muted, short GOP H.264 for scroll seeking"
  }
  capitolPoster = [ordered]@{
    file = "capitol-reference.webp"
    source = $(if ($CapitolPhoto) { "User supplied Capitol photograph" } else { "First frame of Capitol video" })
    sizeBytes = (Get-Item -LiteralPath $poster).Length
  }
  crmNavigation = [ordered]@{
    file = "crm-sidebar-sanitized.webp"
    source = "User supplied CRM screenshot"
    treatment = "Navigation-only crop; original records and profile excluded"
    sizeBytes = (Get-Item -LiteralPath (Join-Path $assetDir "crm-sidebar-sanitized.webp")).Length
  }
}
$manifest | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $assetDir "media-manifest.json") -Encoding utf8
Write-Output "Processed cinematic media in $assetDir"
