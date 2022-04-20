#!/usr/bin/env bash

echo "[Deploying Application]"

git pull

yarn

yarn build

pm2 delete ecosystem.config.js

if [[ "$1" == "--migrate" ]]; then
    echo "[Migrating DB]"
    npx prisma migrate deploy
    npx prisma generate
fi

pm2 start

echo "[Application Deployed]"
