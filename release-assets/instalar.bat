@echo off
setlocal
title Instalar firmware Sloop3-Smk37
net session >nul 2>&1
if errorlevel 1 (
  echo Ejecuta este archivo como administrador: clic derecho - Ejecutar como administrador.
  pause
  exit /b 1
)
cd /d C:\Sloop3\jl-uboot-tool-main\jl-uboot-tool-main
if errorlevel 1 (
  echo No encuentro la carpeta de la herramienta jl-uboot-tool.
  pause
  exit /b 1
)
set "F=%~1"
if "%F%"=="" (
  echo Archivos .bin en C:\Sloop3:
  dir /b C:\Sloop3\*app-area*.bin
  echo.
  set /p "F=Escribe el nombre del archivo a instalar: "
)
set "F=%F:"=%"
if exist "C:\Sloop3\%F%" set "F=C:\Sloop3\%F%"
if not exist "%F%" (
  echo No encuentro el archivo: %F%
  pause
  exit /b 1
)
echo.
echo Archivo: %F%
for /f %%H in ('powershell -nologo -command "(Get-FileHash -Algorithm SHA256 -LiteralPath '%F%').Hash"') do set "H1=%%H"
echo SHA-256 del archivo: %H1%
echo Compruebalo con el que te di (empieza por las mismas letras).
echo.
echo Apaga el teclado y enciendelo con OCTAVE- pulsado y luego REC.
echo Debe aparecer el disco WL82 UBOOT.
pause
echo.
echo Escribiendo...
python jluboottool.py --chip wl82 "write 0x4000 %F%"
echo.
echo Leyendo de vuelta...
if exist C:\Sloop3\check.bin del C:\Sloop3\check.bin
python jluboottool.py --chip wl82 "read 0x4000 0x99000 C:\Sloop3\check.bin"
if not exist C:\Sloop3\check.bin (
  echo No se ha podido leer el teclado. NO lo apagues; vuelve a ejecutar este archivo.
  pause
  exit /b 1
)
for /f %%H in ('powershell -nologo -command "(Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\Sloop3\check.bin').Hash"') do set "H2=%%H"
echo SHA-256 leido:      %H2%
echo.
if /i "%H1%"=="%H2%" (
  echo ===== TODO CORRECTO: coinciden. Apaga el teclado y enciendelo normalmente. =====
) else (
  echo ===== ERROR: NO coinciden. NO apagues el teclado; vuelve a ejecutar este archivo. =====
)
echo.
pause
