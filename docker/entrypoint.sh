#!/bin/sh
set -e

node migrate.mjs

exec node dist/server/entry.mjs
