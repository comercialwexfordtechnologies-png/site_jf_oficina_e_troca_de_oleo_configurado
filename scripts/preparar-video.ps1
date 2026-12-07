# Prepara o vídeo da oficina para rolagem (scroll scrubbing) no Windows.
# Uso (PowerShell, na pasta do projeto):  .\scripts\preparar-video.ps1 C:\caminho\video.mp4 v4
# Depois atualize VERSION em src\config\media.ts para a mesma versão.
# Requer ffmpeg instalado e no PATH (ex.: winget install Gyan.FFmpeg).
param([Parameter(Mandatory = $true)][string]$Src, [Parameter(Mandatory = $true)][string]$Ver)
$ErrorActionPreference = 'Stop'
$Out = Join-Path $PSScriptRoot '..\public\media\oficina'
New-Item -ItemType Directory -Force -Path $Out | Out-Null
ffmpeg -y -i $Src -an -vf "scale=1280:-2:flags=lanczos" -c:v libx264 -preset veryfast -crf 21 -g 1 -keyint_min 1 -pix_fmt yuv420p -profile:v high -movflags +faststart (Join-Path $Out "oficina-$Ver-1280.mp4")
ffmpeg -y -i $Src -an -vf "scale=720:-2:flags=lanczos" -c:v libx264 -preset veryfast -crf 24 -g 1 -keyint_min 1 -pix_fmt yuv420p -profile:v high -movflags +faststart (Join-Path $Out "oficina-$Ver-720.mp4")
ffmpeg -y -i $Src -an -vf "scale=960:-2:flags=lanczos" -c:v libvpx-vp9 -b:v 0 -crf 46 -g 1 -row-mt 1 -deadline good -cpu-used 4 (Join-Path $Out "oficina-$Ver-960.webm")
ffmpeg -y -i $Src -frames:v 1 -vf "scale=1280:-2" -q:v 3 (Join-Path $Out "oficina-$Ver-poster.jpg")
Write-Host "Pronto. Agora defina VERSION = '$Ver' em src\config\media.ts"
