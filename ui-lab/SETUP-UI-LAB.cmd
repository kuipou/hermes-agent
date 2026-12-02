@echo off
setlocal
cd /d "%~dp0.."
python3 -I -B "%~dp0bootstrap-tools.py"
if errorlevel 1 goto failed
python3 -I -B "%~dp0run.py" install
if errorlevel 1 goto failed
echo Setup complete. Start the preview with ui-lab\START-UI-LAB.cmd
exit /b 0
:failed
set "RESULT=%ERRORLEVEL%"
echo Setup failed. Git and Python 3.12+ must be available; no Hermes app was installed.
pause
exit /b %RESULT%
