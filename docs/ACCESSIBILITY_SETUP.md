# macOS Accessibility Setup

## ⚠️ Important: Grant Accessibility Permissions

For Zyra to work on macOS, you need to grant accessibility permissions to your terminal.

### Steps:

1. **Open System Settings**
   - Click the Apple menu () → System Settings

2. **Navigate to Privacy & Security**
   - Click "Privacy & Security" in the sidebar

3. **Open Accessibility Settings**
   - Scroll down and click "Accessibility"

4. **Grant Permission to Terminal**
   - Click the (+) button or toggle on your terminal app:
     - **Terminal** (if using built-in Terminal)
     - **iTerm2** (if using iTerm)
     - **VS Code** (if running from VS Code integrated terminal)
   
5. **Restart Your Terminal**
   - Close and reopen your terminal for changes to take effect

### Verification

After granting permissions, run:
```bash
npm run test:finder
```

You should now see full application and window information!

### Troubleshooting

**Still getting errors?**
- Make sure you restarted your terminal after granting permissions
- Try running: `tccutil reset Accessibility` (then re-grant permissions)
- Check that the correct terminal application is listed in Accessibility settings

**Don't want to grant system-wide access?**
- Consider using Apple's official Accessibility Inspector for testing
- Or build a self-contained app that requests permissions properly
