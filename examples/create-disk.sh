#!/usr/bin/env bash
set -euo pipefail

DISK="disk.img"
SIZE="25G"

if [[ "${CREATE_DISK:-}" != "YES" ]]; then
  echo "This creates a new raw disk image at ./$DISK (logical size $SIZE)." >&2
  echo "Inspect the directory first; rerun with CREATE_DISK=YES only after confirming this is the intended location." >&2
  exit 2
fi

command -v qemu-img >/dev/null 2>&1 || { echo "qemu-img not found" >&2; exit 127; }
if [[ -e "$DISK" || -L "$DISK" ]]; then
  echo "Refusing to overwrite existing path: $DISK" >&2
  exit 3
fi

if ! df -BG --output=avail . >/dev/null 2>&1; then
  echo "GNU df with --output=avail is required for the free-space check." >&2
  exit 4
fi
AVAILABLE_GB="$(df -BG --output=avail . | tail -n 1 | tr -cd '0-9')"
if [[ -z "$AVAILABLE_GB" ]] || (( AVAILABLE_GB < 27 )); then
  echo "Need at least 27 GiB available for a new 25 GiB image; found ${AVAILABLE_GB:-unknown} GiB." >&2
  exit 5
fi

printf 'Creating a new raw image: %s (%s logical size); filesystem reports %s GiB available.\n' "$DISK" "$SIZE" "$AVAILABLE_GB"
qemu-img create -f raw "$DISK" "$SIZE"
qemu-img info "$DISK"
echo "Inspect the result and confirm sparse/allocation behavior before installing an OS."
