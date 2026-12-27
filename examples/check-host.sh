#!/usr/bin/env bash
set -uo pipefail

QEMU_BIN="${QEMU_BIN:-qemu-system-x86_64}"
section() { printf '\n== %s ==\n' "$1"; }

section "Host"
printf 'kernel: '; uname -sr 2>/dev/null || echo unavailable
printf 'architecture: '; uname -m 2>/dev/null || echo unavailable
printf 'logical CPUs: '; getconf _NPROCESSORS_ONLN 2>/dev/null || echo unavailable
if [[ -r /proc/meminfo ]]; then awk '/^MemTotal:/ {printf "RAM total: %.2f GiB\n", $2/1048576}' /proc/meminfo; fi
printf 'working-directory disk space:\n'; df -h . 2>/dev/null || true

section "QEMU"
if command -v "$QEMU_BIN" >/dev/null 2>&1; then
  "$QEMU_BIN" --version 2>/dev/null | head -n 1
  printf 'compiled accelerators:\n'
  "$QEMU_BIN" -accel help 2>&1 || true
else
  printf 'not installed: %s\n' "$QEMU_BIN"
fi

section "KVM device (presence/permissions only; not a runtime proof)"
if [[ -e /dev/kvm ]]; then
  ls -l /dev/kvm
  if [[ -c /dev/kvm && -r /dev/kvm && -w /dev/kvm ]]; then
    echo 'current user can read/write /dev/kvm'
  else
    echo 'current user cannot fully access /dev/kvm'
  fi
else
  echo '/dev/kvm is absent'
fi

section "Ports relevant to sample"
if command -v ss >/dev/null 2>&1; then
  ss -ltn 2>/dev/null | awk 'NR==1 || /:(3000|5555|5900|6080|6081)([[:space:]]|$)/'
else
  echo 'ss not installed; port availability not checked'
fi

echo
echo 'This report does not prove that a VM, guest OS, KVM runtime, noVNC or serial console is working.'
