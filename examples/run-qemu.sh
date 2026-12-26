#!/usr/bin/env bash
set -euo pipefail

# Example only: use an installed guest and an existing disk.img.
# Set REQUIRE_KVM=1 (e.g. for Codespaces) to refuse TCG fallback.
QEMU_BIN="${QEMU_BIN:-qemu-system-x86_64}"
REQUIRE_KVM="${REQUIRE_KVM:-0}"
command -v "$QEMU_BIN" >/dev/null 2>&1 || {
  echo "QEMU binary not found: $QEMU_BIN" >&2
  exit 127
}
[[ -f disk.img ]] || {
  echo "disk.img not found; refusing to create or overwrite a disk automatically." >&2
  exit 2
}

ACCEL_HELP="$("$QEMU_BIN" -accel help 2>&1 || true)"
if [[ -c /dev/kvm && -r /dev/kvm && -w /dev/kvm && "$ACCEL_HELP" == *kvm* ]]; then
  ACCEL="kvm"
  CPU="host"
  echo "Selected KVM; QEMU startup must still be verified." >&2
elif [[ "$REQUIRE_KVM" == "1" ]]; then
  echo "KVM required but /dev/kvm is unavailable/inaccessible or this QEMU build lacks KVM." >&2
  exit 1
else
  ACCEL="tcg,thread=multi"
  CPU="max"
  echo "KVM unavailable; selecting QEMU TCG (slower)." >&2
fi

# If KVM initialization fails at runtime, this exits with QEMU's error; it does not
# silently retry using TCG. Review QEMU output before deciding whether to change mode.
exec "$QEMU_BIN" \
  -name nekovm \
  -accel "$ACCEL" \
  -cpu "$CPU" \
  -smp 4 \
  -m 4G \
  -drive if=none,id=nvme0,format=raw,file=disk.img \
  -device nvme,drive=nvme0,serial=nekovm-disk \
  -device virtio-vga \
  -serial tcp:127.0.0.1:5555,server=on,wait=off \
  -vnc 127.0.0.1:0 \
  -boot order=c
