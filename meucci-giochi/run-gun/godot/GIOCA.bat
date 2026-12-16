@echo off
rem Livello 4 - IL FARO (Godot 4.7). Con "demo" gioca da solo.
set G=%LOCALAPPDATA%\Microsoft\WinGet\Packages\GodotEngine.GodotEngine_Microsoft.Winget.Source_8wekyb3d8bbwe
if /I "%1"=="demo" (
  start "" "%G%\Godot_v4.7.2-stable_win64.exe" --path "%~dp0godot" -- --demo
) else (
  start "" "%G%\Godot_v4.7.2-stable_win64.exe" --path "%~dp0godot"
)
