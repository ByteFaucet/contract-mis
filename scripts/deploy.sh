#!/usr/bin/env bash

echo "[Deploying Application]"

git pull

yarn

if [[ "$1" == "--migrate" ]]; then
    echo "[Migrating DB]"
    npx prisma migrate deploy
    npx prisma generate
fi

yarn build

pm2 delete ecosystem.config.js

pm2 start

echo "[Application Deployed]"
