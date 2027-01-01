#!/bin/sh
# Starts Apache in the container.
set -e

# The template has a public default secret - with it anybody could create admin tokens
if [ "${#JWT_SECRET}" -lt 32 ]; then
    echo "JWT_SECRET is missing or shorter than 32 characters - not starting." >&2
    exit 1
fi

# The hosting platform tells us the port in PORT
PORT="${PORT:-80}"
sed -i "s/^Listen .*/Listen $PORT/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:[0-9]*>/<VirtualHost *:$PORT>/" /etc/apache2/sites-available/000-default.conf

# mod_php needs exactly one MPM: prefork
a2dismod -q -f mpm_event mpm_worker >/dev/null 2>&1 || true
a2enmod -q mpm_prefork >/dev/null

exec apache2-foreground
