@echo off
setlocal
title Sloop3-Smk37 firmware installer
net session >nul 2>&1
if errorlevel 1 (
  echo Run this file as administrator: right-click - Run as administrator.
  pause
  exit /b 1
)
cd /d C:\Sloop3\jl-uboot-tool-main\jl-uboot-tool-main 2>nul
if errorlevel 1 cd /d C:\Sloop3\jl 2>nul
if not exist jluboottool.py (
  echo Cannot find jl-uboot-tool. Unzip it to C:\Sloop3\jl-uboot-tool-main or C:\Sloop3\jl
  pause
  exit /b 1
)
set "F=%~1"
if "%F%"=="" (
  echo .bin files in C:\Sloop3:
  dir /b C:\Sloop3\*app-area*.bin
  echo.
  set /p "F=Type the name of the file to install: "
)
set "F=%F:"=%"
if exist "C:\Sloop3\%F%" set "F=C:\Sloop3\%F%"
if not exist "%F%" (
  echo File not found: %F%
  pause
  exit /b 1
)
echo.
echo File: %F%
for /f %%H in ('powershell -nologo -command "(Get-FileHash -Algorithm SHA256 -LiteralPath '%F%').Hash"') do set "H1=%%H"
echo SHA-256 of the file: %H1%
echo Check that it matches SHA256SUMS.txt from the release.
echo Use the Pro file only on a Pro, the Elite file only on an Elite.
echo.
echo Power the keyboard off, then on while holding OCTAVE-, then press REC.
echo The disk WL82 UBOOT must appear.
pause
echo.
echo Writing...
python jluboottool.py --chip wl82 "write 0x4000 %F%"
echo.
echo Reading back...
if exist C:\Sloop3\check.bin del C:\Sloop3\check.bin
python jluboottool.py --chip wl82 "read 0x4000 0x99000 C:\Sloop3\check.bin"
if not exist C:\Sloop3\check.bin (
  echo Could not read the keyboard. Do NOT power it off; run this file again.
  pause
  exit /b 1
)
for /f %%H in ('powershell -nologo -command "(Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\Sloop3\check.bin').Hash"') do set "H2=%%H"
echo SHA-256 read back:  %H2%
echo.
if /i "%H1%"=="%H2%" (
  echo ===== ALL GOOD: they match. Power the keyboard off and on normally. =====
) else (
  echo ===== ERROR: they do NOT match. Do NOT power off; run this file again. =====
)
echo.
pause
