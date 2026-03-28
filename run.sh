#!/bin/bash

# Build the Wasm module first
echo "Building Wasm module..."
cd ui
npm run build:wasm

# Start the dev server
echo "Starting development server..."
npm run dev
