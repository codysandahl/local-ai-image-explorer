#!/bin/bash

cd src/frontend || { echo "Error: Cannot cd to src/frontend"; exit 1; }

if [ ! -d "node_modules" ]; then
    echo "Warning: node_modules not found. Running npm run dev may fail."
fi

npm run dev
