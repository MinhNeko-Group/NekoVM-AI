#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
QEMU_BIN="${QEMU_BIN:-qemu-system-x86_64}"
REQUIRE_KVM="${REQUIRE_KVM:-0}"
DISK_PATH="${DISK_PATH:-disk.img}"

command -v "$QEMU_BIN" >/dev/null 2>&1 || { echo "QEMU binary not found: $QEMU_BIN" >&2; exit 127; }
[[ -f "$DISK_PATH" && ! -L "$DISK_PATH" ]] || {
  echo "Expected an existing regular disk image: $DISK_PATH. Refusing to create or overwrite it." >&2
  exit 2
}

if bash "$ROOT/check-kvm.sh" --quiet; then
  ACCEL="kvm"
  CPU="host"
  echo "KVM runtime probe passed; launching with KVM." >&2
elif [[ "$REQUIRE_KVM" == "1" ]]; then
  echo "KVM is required but runtime probe failed; refusing TCG fallback." >&2
  exit 1
else
  ACCEL="tcg,thread=multi"
  CPU="max"
  echo "KVM runtime probe failed; launching with TCG (slower)." >&2
fi

exec "$QEMU_BIN" \
  -name nekovm \
  -accel "$ACCEL" \
  -cpu "$CPU" \
  -smp 4 \
  -m 4G \
  -drive if=none,id=nvme0,format=raw,file="$DISK_PATH" \
  -device nvme,drive=nvme0,serial=nekovm-disk \
  -device virtio-vga \
  -serial tcp:127.0.0.1:5555,server=on,wait=off \
  -vnc 127.0.0.1:0 \
  -nic user,model=virtio-net-pci \
  -boot order=c
