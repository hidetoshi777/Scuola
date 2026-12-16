@echo off
rem Run and Gun: server del gioco (file, classifica, livelli Godot) + Chrome con backend Vulkan (in Direct3D 11 il
rem motore non parte). Si apre il menu; aggiungi ?demo=1 all'indirizzo per vederlo giocare da solo.
cd /d "%~dp0"
start "Run and Gun - server" /min node tools\serve_rungun.mjs --port 8855
timeout /t 1 /nobreak >nul
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --use-angle=vulkan --autoplay-policy=no-user-gesture-required --start-fullscreen --user-data-dir="%LOCALAPPDATA%\rungun_chrome" --app=http://127.0.0.1:8855/index.html
