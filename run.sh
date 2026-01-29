#!/bin/bash

# Project Runner Script
# Usage: ./run.sh [OPTION]
# 
# Options:
#   (no flag)    Run both frontend and backend in development mode
#   --preview     Run both frontend and backend in preview/production mode  
#   --frontend    Run only frontend in development mode
#   --backend     Run only backend in development mode
#
# Examples:
#   ./run.sh              # Full development stack
#   ./run.sh --preview     # Full preview stack
#   ./run.sh --frontend    # Frontend only
#   ./run.sh --backend     # Backend only

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

count=0

title=""
# Script title
PREVIEW_MODE=false
FRONTEND_ONLY=false
BACKEND_ONLY=false
QUICK=false

if [[ "$1" == "--quick" || "$2" == "--quick" ]]; then
    QUICK=true
fi

if [[ "$1" == "--preview" ]]; then
    PREVIEW_MODE=true
    title="${GREEN}   Running in ${BLUE}PREVIEW${GREEN} mode...${NC}"
elif [[ "$1" == "--frontend" ]]; then
    FRONTEND_ONLY=true
    title="${GREEN}   Running ${BLUE}FRONTEND ONLY${GREEN} in development mode...${NC}"
elif [[ "$1" == "--backend" ]]; then
    BACKEND_ONLY=true
    title="${GREEN}   Running ${BLUE}BACKEND ONLY${GREEN} in development mode...${NC}"
else
    title="${GREEN}   Running in ${BLUE}DEVELOPMENT${GREEN} mode...${NC}"
fi

next () {
  clear
  echo -e "$title"
  count=$((count + 1))
}

set -e  # Exit on any error

echo -e "${YELLOW}Checking Node.js version...${NC}"
NODE_VERSION=$(node -v | sed 's/v//')
NODE_MAJOR=$(echo $NODE_VERSION | cut -d. -f1)
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo -e "${RED}Error: Node.js 20.x or higher is required. Current version: v$NODE_VERSION${NC}"
  exit 1
fi
echo -e "${GREEN}Node.js version is correct (v$NODE_VERSION).${NC}"

echo -e "${YELLOW}Checking npm version...${NC}"
NPM_VERSION=$(npm -v)
NPM_MAJOR=$(echo $NPM_VERSION | cut -d. -f1)
if [ "$NPM_MAJOR" -lt 10 ]; then
  echo -e "${RED}Error: npm 10.x or higher is required. Current version: $NPM_VERSION${NC}"
  exit 1
fi
echo -e "${GREEN}npm version is correct ($NPM_VERSION).${NC}"

# Uncomment and modify if environment variable check is needed
# echo -e "${YELLOW}Checking environment variables...${NC}"
# if [ ! -f client/.env ]; then
#   echo -e "${RED}Error: .env file is missing.${NC}"
#   exit 1
# fi
# if ! grep -q "VITE_API_KEY=" client/.env; then
#   echo -e "${RED}Error: VITE_API_KEY is not set in .env file.${NC}"
#   exit 1
# fi
# echo -e "${GREEN}Environment variables are set.${NC}"

if [[ "$QUICK" != true ]]; then

  next
  # Install dependencies
  echo -e "${GREEN}${count}. Installing dependencies...${NC}"
  npm ci

  if [[ "$BACKEND_ONLY" != true ]]; then
      cd client && npm ci
      cd ..
  fi

  if [[ "$FRONTEND_ONLY" != true ]]; then
      cd server && npm ci
      cd ..
  fi

  next
  # Run tests
  echo -e "${GREEN}${count}. Running tests...${NC}"

  if [[ "$BACKEND_ONLY" != true ]]; then
      npm run test:frontend
  fi

  if [[ "$FRONTEND_ONLY" != true ]]; then
      npm run test:backend
  fi
fi

next
if [[ "$PREVIEW_MODE" == true ]]; then
    echo -e "${GREEN}${count}. Cleaning and building...${NC}"

    # Preview mode: build and preview
    echo -e "${GREEN}Cleaning previous builds...${NC}"
    rm -rf client/dist
    count=$((count + 1))

    echo -e "${GREEN}Building for production...${NC}"
    if [[ "$BACKEND_ONLY" != true ]]; then
        npm run build:frontend
    fi
    if [[ "$FRONTEND_ONLY" != true ]]; then
        npm run build:backend
    fi
    count=$((count + 1))

    echo -e "${GREEN}Build complete! Files are in client/dist/${NC}"
    count=$((count + 1))

    echo -e "${GREEN}Running preview...${NC}"
    if [[ "$FRONTEND_ONLY" == true ]]; then
        npm run preview:frontend
    elif [[ "$BACKEND_ONLY" == true ]]; then
        npm run preview:backend
    else
        npm run preview
    fi
else
    # Development mode: run dev server
    echo -e "${GREEN}${count}. Starting development server...${NC}"
    if [[ "$FRONTEND_ONLY" == true ]]; then
        npm run dev:frontend
    elif [[ "$BACKEND_ONLY" == true ]]; then
        npm run dev:backend
    else
        npm run dev
    fi
fi