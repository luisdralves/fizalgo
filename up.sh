#!/usr/bin/env zsh

cd /mnt/important/home/miguel/Documents/projects/react/fizalgo
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"  # This loads nvm
nvm use 20
if [[ "$DEMO" == true ]]; then
  dotenv -e .env.demo -- bun run start -p 8205
else
  bun start -p 8202
fi