#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
QEMU_BIN="${QEMU_BIN:-qemu-system-x86_64}"
INSTALL_ISO="${INSTALL_ISO:-}"
DISK_PATH="${DISK_PATH:-disk.img}"
REQUIRE_KVM="${REQUIRE_KVM:-0}"

[[ -n "$INSTALL_ISO" ]] || { echo "Set INSTALL_ISO to the verified installer ISO path." >&2; exit 2; }
[[ -f "$INSTALL_ISO" && -r "$INSTALL_ISO" ]] || { echo "Installer ISO is missing or unreadable: $INSTALL_ISO" >&2; exit 3; }
[[ -f "$DISK_PATH" && ! -L "$DISK_PATH" ]] || { echo "Disk image must already exist as a regular file: $DISK_PATH. Review/create it separately; this script will not create or overwrite it." >&2; exit 4; }
command -v "$QEMU_BIN" >/dev/null 2>&1 || { echo "QEMU not found: $QEMU_BIN" >&2; exit 127; }

if bash "$ROOT/check-kvm.sh" --quiet; then
  ACCEL="kvm"
  CPU="host"
  echo "Using KVM (runtime probe passed)."
elif [[ "$REQUIRE_KVM" == "1" ]]; then
  echo "KVM was required but the runtime probe failed; refusing to use TCG." >&2
  exit 5
else
  ACCEL="tcg,thread=multi"
  CPU="max"
  echo "KVM runtime probe failed; using TCG. Expect slower emulation." >&2
fi

printf 'Booting installer ISO: %s\nDisk image: %s\n' "$INSTALL_ISO" "$DISK_PATH"
echo "VNC is bound to 127.0.0.1:5900; serial TCP is bound to 127.0.0.1:5555. Keep both behind a trusted tunnel/proxy."

exec "$QEMU_BIN" \
  -name nekovm-installer \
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
  -cdrom "$INSTALL_ISO" \
  -boot order=d,menu=on
