@echo off
echo ============================================
echo Product Opportunity Radar - Setup Script
echo ============================================
echo.

REM Check Python installation
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.9 or higher from python.org
    pause
    exit /b 1
)

echo [1/5] Python found
python --version

REM Create virtual environment
echo.
echo [2/5] Creating virtual environment...
if exist "venv\" (
    echo Virtual environment already exists. Skipping...
) else (
    python -m venv venv
    echo Virtual environment created.
)

REM Activate virtual environment
echo.
echo [3/5] Activating virtual environment...
call venv\Scripts\activate

REM Install dependencies
echo.
echo [4/5] Installing dependencies...
pip install --upgrade pip
pip install -r requirements.txt

REM Setup environment file
echo.
echo [5/5] Setting up environment configuration...
if exist ".env" (
    echo .env file already exists. Skipping...
) else (
    copy .env.example .env
    echo .env file created from .env.example
    echo IMPORTANT: Please edit .env file and add your API keys!
)

echo.
echo ============================================
echo Setup Complete!
echo ============================================
echo.
echo Next steps:
echo 1. Edit .env file and add your API keys:
echo    - PRODUCT_HUNT_API_TOKEN (required for Product Hunt data)
echo    - OLLAMA_URL and OLLAMA_MODEL (for AI analysis)
echo.
echo 2. Install Ollama (for AI features):
echo    - Download from: https://ollama.com
echo    - Run: ollama pull llama3.2:latest
echo.
echo 3. Start the server:
echo    - Run: start.bat
echo    - Or: uvicorn app.main:app --reload
echo.
echo 4. Visit the API documentation:
echo    - http://localhost:8000/docs
echo.
pause
