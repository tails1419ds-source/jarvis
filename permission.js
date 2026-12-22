document.getElementById('go').addEventListener('click', async () => {
  const msg = document.getElementById('msg');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    msg.textContent = 'Done. You can close this tab and tap the orb in Jarvis.';
  } catch (e) {
    msg.textContent = 'Permission was blocked. Click the lock icon in the address bar, allow Microphone, then try again.';
  }
});
