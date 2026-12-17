# Starts Ollama check, FastAPI backend, and Vite frontend in separate PowerShell windows.
# Usage (from repo root): .\scripts\start_demo.ps1

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$BackendDir = Join-Path $RepoRoot "backend"
$FrontendDir = Join-Path $RepoRoot "frontend"
$VenvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"

Write-Host "=== AI Meeting-to-Execution OS - Demo Startup ===" -ForegroundColor Cyan

# 1. Check Ollama & qwen2.5:latest
Write-Host "[1/3] Checking Ollama (http://localhost:11434)..." -ForegroundColor Yellow
try {
    $tags = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 3
    $models = $tags.models | ForEach-Object { $_.name }
    if ($models -contains "qwen2.5:latest") {
        Write-Host "      Ollama is running with qwen2.5:latest." -ForegroundColor Green
    } else {
        Write-Host "      WARNING: Ollama is running, but qwen2.5:latest was not found. Models: $($models -join ', ')" -ForegroundColor Red
    }
} catch {
    Write-Host "      WARNING: Ollama is not reachable at http://localhost:11434. Start it with 'ollama serve'." -ForegroundColor Red
}

# 2. Start Backend (FastAPI + Uvicorn)
Write-Host "[2/3] Launching FastAPI backend on http://localhost:8000 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$BackendDir'; & '$VenvPython' -m uvicorn app.main:app --reload"

# 3. Start Frontend (React + Vite)
Write-Host "[3/3] Launching React frontend on http://localhost:5173 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$FrontendDir'; npm run dev"

Write-Host ""
Write-Host "Demo URLs:" -ForegroundColor Cyan
Write-Host "  Dashboard : http://localhost:5173"
Write-Host "  API Docs  : http://localhost:8000/docs"
Write-Host "  Health    : http://localhost:8000/health"
