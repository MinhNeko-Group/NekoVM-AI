#!/usr/bin/env bash
set -euo pipefail

# Example only: ensure the selected OS is installed and disk.img exists first.
# Set REQUIRE_KVM=1 to fail instead of falling back to TCG.
REQUIRE_KVM="${REQUIRE_KVM:-0}"
if [[ -c /dev/kvm && -r /dev/kvm && -w /dev/kvm ]]; then
  ACCEL="kvm"
  CPU="host"
elif [[ "$REQUIRE_KVM" == "1" ]]; then
  echo "KVM required but /dev/kvm is unavailable or inaccessible." >&2
  exit 1
else
  ACCEL="tcg,thread=multi"
  CPU="max"
  echo "KVM unavailable; using QEMU TCG (slower)." >&2
fi

exec qemu-system-x86_64 \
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
