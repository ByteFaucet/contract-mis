#!/usr/bin/env bash

echo "[Deploying Application]"

git pull

pm2 delete ecosystem.config.js

if [[ "$1" == "--migrate" ]]; then
    echo "[Migrating DB]"
    npx prisma migrate deploy
    npx prisma generate
fi

yarn

yarn build

pm2 start

echo "[Application Deployed]"
