#!/usr/bin/env bash
# Prepara o vídeo da oficina para rolagem (scroll scrubbing).
# Uso: bash scripts/preparar-video.sh caminho/do/video.mp4 v4
# Depois atualize VERSION em src/config/media.ts para a mesma versão. Requer ffmpeg.
set -euo pipefail
SRC="${1:?Informe o arquivo de vídeo de origem}"
VER="${2:?Informe a versão, ex.: v4}"
OUT="$(dirname "$0")/../public/media/oficina"
mkdir -p "$OUT"
# -an remove o áudio; -g 1 = todo quadro é quadro-chave (busca instantânea ao rolar)
ffmpeg -y -i "$SRC" -an -vf "scale=1280:-2:flags=lanczos" -c:v libx264 -preset veryfast -crf 21 -g 1 -keyint_min 1 -pix_fmt yuv420p -profile:v high -movflags +faststart "$OUT/oficina-$VER-1280.mp4"
ffmpeg -y -i "$SRC" -an -vf "scale=720:-2:flags=lanczos" -c:v libx264 -preset veryfast -crf 24 -g 1 -keyint_min 1 -pix_fmt yuv420p -profile:v high -movflags +faststart "$OUT/oficina-$VER-720.mp4"
ffmpeg -y -i "$SRC" -an -vf "scale=960:-2:flags=lanczos" -c:v libvpx-vp9 -b:v 0 -crf 46 -g 1 -row-mt 1 -deadline good -cpu-used 4 "$OUT/oficina-$VER-960.webm"
ffmpeg -y -i "$SRC" -frames:v 1 -vf "scale=1280:-2" -q:v 3 "$OUT/oficina-$VER-poster.jpg"
echo "Pronto. Agora defina VERSION = '$VER' em src/config/media.ts"
