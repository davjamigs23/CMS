#!/bin/bash
if [ -z "$DATABASE_URL" ]; then
  echo "DATABASE_URL is not set"
  exit 1
fi
echo "Attempting to push schema to $DATABASE_URL"
npx prisma db push --url "$DATABASE_URL" --accept-data-loss
