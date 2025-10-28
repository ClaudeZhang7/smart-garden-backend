#!/bin/sh
set -e

# attendre la DB si tu as POSTGRES_* en ENV (sinon enlève ce bloc)
if [ -n "$DATABASE_URL" ]; then
  # simple pause si tu ne veux pas nc
  sleep 2
fi

# migrations sur le build JS
npx typeorm migration:run -d dist/data-source.js || true

# démarrer l'app
node dist/main
