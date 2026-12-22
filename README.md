# Jarvis for Chrome

## Install
1. Unzip this folder.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the `jarvis-extension` folder.
4. Pin the Jarvis icon, then click it to open the side panel.

## Set up the AI
Click the gear icon, pick a provider, paste a key, and press Save.
- Gemini: free key at aistudio.google.com/apikey
- Groq: free key at console.groq.com/keys
- Ollama (no key): run Ollama with `OLLAMA_ORIGINS=*`, then pick "Ollama (local)"
- Model names change over time. If you get a "model not found" error, type a current model name in the Model field.

## Microphone
The first time you tap the orb, a tab opens asking for microphone access. Allow it once.
Voice recognition in Chrome uses Google's speech service, so it needs internet.

## Try
- "Open YouTube" (works with no key)
- "Search YouTube for lo-fi music and play the first video"
- "What tabs do I have open?"
- "Close all tabs except Gmail"
- "Summarize this page"
- "Pause the video" / "Skip 30 seconds"

## Notes
- Pages that were open before you installed the extension are handled automatically, but browser-internal pages (chrome://) can't be read or clicked.
- "Always listening" only works while the side panel is open.
