# Guest serial console samples (Linux)

These are examples to adapt after identifying the guest distribution and bootloader. Do not blindly overwrite the guest's current boot config. Take a backup, inspect existing kernel arguments, preserve unrelated settings, then verify at the VM console. This does not configure host QEMU or WebSocket proxy.

## Debian 12 / systemd / GRUB

Run inside the guest after installation. Enable a login getty on the serial device:

```bash
sudo systemctl enable --now serial-getty@ttyS0.service
systemctl is-enabled serial-getty@ttyS0.service
systemctl --no-pager --full status serial-getty@ttyS0.service
```

Add serial output while preserving graphical console. Edit `/etc/default/grub` and append `console=ttyS0,115200n8` to the existing `GRUB_CMDLINE_LINUX` or `GRUB_CMDLINE_LINUX_DEFAULT`. For example, keep both consoles:

```text
GRUB_CMDLINE_LINUX_DEFAULT="quiet console=tty0 console=ttyS0,115200n8"
```

Then regenerate GRUB configuration on Debian and reboot:

```bash
sudo cp -a /etc/default/grub "/etc/default/grub.nekovm-backup.$(date +%Y%m%d%H%M%S)"
sudoedit /etc/default/grub
sudo update-grub
sudo reboot
```

After reboot, check the kernel command line and service:

```bash
cat /proc/cmdline
systemctl is-active serial-getty@ttyS0.service
```

Do not run the example `cp`/edit blindly if the backup location is not writable or if the file has custom configuration. Keep the noVNC console available for recovery.

## Arch Linux / systemd / GRUB

The getty unit is generally the same for systemd guests:

```bash
sudo systemctl enable --now serial-getty@ttyS0.service
```

Preserve and edit existing GRUB arguments in `/etc/default/grub`, adding `console=tty0 console=ttyS0,115200n8` as appropriate, then regenerate using the command appropriate to the installed bootloader and mount layout. A common GRUB command is:

```bash
sudo grub-mkconfig -o /boot/grub/grub.cfg
```

Verify that `/boot/grub/grub.cfg` is the active configuration before writing it. Other bootloaders (systemd-boot, GRUB on UEFI, cloud images) need their own procedure.

## Troubleshooting checklist

- Host QEMU must attach the guest UART to a reachable serial backend, e.g. TCP bound to `127.0.0.1`; the proxy must forward the correct port.
- Confirm the guest device name is `ttyS0` for this QEMU machine/device setup.
- Confirm the `console=...` argument appears in `/proc/cmdline` and getty is active.
- Test with a harmless key/Enter and observe guest response. Do not test by entering a password that would be echoed or logged.
- A listening host TCP/WebSocket port only proves transport availability; it does not prove guest kernel output or getty input.
