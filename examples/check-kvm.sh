#!/usr/bin/env bash
set -uo pipefail

QEMU_BIN="${QEMU_BIN:-qemu-system-x86_64}"
TIMEOUT_SECONDS="${KVM_PROBE_SECONDS:-2}"
QUIET=0
[[ "${1:-}" == "--quiet" ]] && QUIET=1
say() { (( QUIET )) || printf '%s\n' "$*"; }
fail() { say "KVM probe: FAIL — $*"; exit 1; }

command -v "$QEMU_BIN" >/dev/null 2>&1 || fail "QEMU not found: $QEMU_BIN"
[[ -c /dev/kvm ]] || fail "/dev/kvm is absent or not a character device"
[[ -r /dev/kvm && -w /dev/kvm ]] || fail "current user lacks read/write access to /dev/kvm"

ACCEL_HELP="$("$QEMU_BIN" -accel help 2>&1 || true)"
[[ "$ACCEL_HELP" == *kvm* ]] || fail "this QEMU build does not list KVM in -accel help"
command -v timeout >/dev/null 2>&1 || fail "timeout utility is needed for the bounded runtime probe"

LOG="$(mktemp)" || fail "cannot create temporary log"
trap 'rm -f "$LOG"' EXIT
set +e
timeout --signal=TERM --kill-after=2 "${TIMEOUT_SECONDS}s" \
  "$QEMU_BIN" \
  -machine none,accel=kvm \
  -cpu host \
  -smp 1 \
  -m 32M \
  -nodefaults \
  -display none \
  -serial none \
  -monitor none \
  -S \
  >"$LOG" 2>&1
STATUS=$?
set -e

if [[ "$STATUS" -eq 124 ]] && ! grep -Eqi 'failed to initialize kvm|could not access kvm|permission denied|kvm.*(fail|error)' "$LOG"; then
  say "KVM probe: PASS — QEMU remained alive until the timeout while initialized with KVM."
  exit 0
fi

say "KVM probe: FAIL — QEMU did not pass the bounded KVM startup test (exit $STATUS)."
if (( ! QUIET )) && [[ -s "$LOG" ]]; then cat "$LOG"; fi
exit 1
