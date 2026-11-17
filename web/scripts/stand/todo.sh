#!/usr/bin/env bash
# Regenera todo el material del stand con la dirección vigente (QR, acrílicos, flyer, videos).
set -euo pipefail
cd "$(dirname "$0")/../.."
node scripts/stand/impresos.mjs
node scripts/stand/acrilico.mjs
node scripts/stand/cta.mjs
node scripts/stand/cta-lento.mjs
node scripts/stand/grabar.mjs          # los 6 videos del stand (~10 min)
python3 scripts/stand/unir.py
echo "todo listo"
