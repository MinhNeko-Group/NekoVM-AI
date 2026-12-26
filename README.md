# NekoVM-AI

Reusable prompts and code examples for asking an AI agent to build and run a QEMU VM workspace on infrastructure you control.

## Quick start

1. Pick one of the three copy-ready prompts in [`prompts/`](prompts/).
2. Replace the OS once in the prompt's `TARGET_OS = "Debian 12"` line.
3. Replace the connection placeholders with your own VPS or SSHX details. Never commit passwords, private keys, tokens, or live SSHX URLs to this repository.
4. Send the complete prompt to your AI agent and provide access to this public repository.

The prompts explicitly instruct the agent to read the repository guidance first, inspect the current environment, avoid destructive changes, verify acceleration, and report what actually ran.

## Choose a prompt

- [`prompts/VPS-SSH.md`](prompts/VPS-SSH.md): connect directly to a VPS over SSH; use KVM when available, otherwise TCG.
- [`prompts/CODESPACES-SSHX.md`](prompts/CODESPACES-SSHX.md): operate inside GitHub Codespaces via a user-provided SSHX session; KVM is required, and the agent must stop and report a blocker if unavailable.
- [`prompts/VPS-SSHX.md`](prompts/VPS-SSHX.md): operate on a VPS through SSHX when direct SSH is unavailable; use KVM when available, otherwise TCG.
- [`prompts/BUILD-NEKOVM.md`](prompts/BUILD-NEKOVM.md): shared VM/UI requirements and code examples.
- [`examples/`](examples/): reusable QEMU and acceleration-selection samples.

## Default VM shape

The shared example uses x86_64, QEMU TCG or KVM according to the selected environment, 4 vCPU, 4 GiB RAM, a 25 GiB raw NVMe image named `disk.img`, virtio-vga, noVNC on top, and an interactive serial console below. Adapt the guest boot and serial-getty configuration to the selected OS rather than assuming every installer configures serial automatically.

## Safety notes

Connection information in prompts is placeholder-only. Provide secrets through a secure channel or interactive credential prompt; do not paste passwords into files or shell history. Treat an SSHX link as a temporary access credential. Do not expose SSH/VNC/serial ports publicly unless specifically configured with appropriate network controls. The AI must not format disks, reinstall an existing VM, or overwrite user data without explicit approval.
