# Hertzio B2B Studio — independent prototype

This is a new standalone build, not an export or modification of the original chatgpt.site project. No build tools, package installs or terminal are required for deployment. Keep the source in a GitHub repository you control.

## Publish
This static application is intended for HTTPS hosting on Vercel, linked to this repository. No framework or build step is required. Open the site in desktop Chrome or Edge, plug in the DDJ-FLX4 via USB, enable audio and allow MIDI access. Load demo beats or import authorized files, set the BPM, then play.

## Connect another DJ
Both DJs open the same site. DJ 1 clicks Connect partner > Create invite, sends the complete code to DJ 2 privately. DJ 2 pastes the invite > Accept invite, returns the reply. DJ 1 pastes reply > Accept reply. Audio is processed locally before it is sent; partner audio is monitored locally and not sent back. STUN-only connectivity may fail behind some NATs/firewalls; a TURN relay and automatic signaling are not included. No shared library state or track sharing is implemented yet.

## Features in code
Two stereo buffer-based decks, audio worklet playback and scratch prototype, pitch bend, manual BPM/tempo matching, 8 hot cues with local persistence, manual loops/beat-length loops, beat jumps, sampler (synthetic sounds), pad FX, EQ/filter/gain/crossfader, echo/reverb/flanger/filter/repeat echo, waveform, controller MIDI decoder and LED output, Openverse search, local file import. Imported files are held in memory. Spotify link is external only. Keyboard/key shift, hardware headphone routing, Smart CFX/Fader, independent pitch/time stretch, automatic beat grid, fully accurate scratch calibration, true slip roll, recording and one-click room invite remain unimplemented. For Openverse check each license, credit CC BY creators, and expect some remote audio URLs to fail due to CORS. Use local authorized files as fallback. The local HTML may work in Chrome but HTTPS is recommended for MIDI and audio worklet permissions.

## Verification
JavaScript syntax check and nine simulated MIDI decoder tests passed. Chromium DOM smoke test confirmed initial rendering, eight pads, pad mode change, FX toggle, no page errors. Browser test environment blocked navigation to file:// and localhost; audio playback, real MIDI, LED behavior, live internet library and cross-network WebRTC were not verified. Treat this as a prototype, not a performance-ready replacement.

MIDI reference: https://downloads.support.alphatheta.com/software_info/dj-controllers/DDJ-FLX4/DDJ-FLX4_MIDI_message_List_E1.pdf
Cloudflare: https://developers.cloudflare.com/pages/get-started/direct-upload/
