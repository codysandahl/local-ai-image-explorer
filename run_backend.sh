#!/bin/bash

cd src/backend || { echo "Error: Cannot cd to src/backend"; exit 1; }

# Use .venv (with dot) as per project structure
if [ ! -d ".venv" ]; then
    echo "Error: Virtual environment not found at .venv"
    exit 1
fi

source .venv/bin/activate || { echo "Error: Failed to activate virtual environment"; exit 1; }
uvicorn main:app --reload --host 0.0.0.0 --port 8011
