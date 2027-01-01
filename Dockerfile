# Sofra - production image: Apache + PHP serving frontend/ and backend/ from one address.
# All secrets come from ENVIRONMENT VARIABLES (Config::get_env) and are never part of the image.
# 8.4: composer.lock contains packages that need PHP >= 8.4.1
FROM php:8.4-apache

RUN apt-get update && apt-get install -y --no-install-recommends unzip \
    && docker-php-ext-install pdo_mysql \
    && a2enmod rewrite \
    && sed -i 's/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY frontend/ frontend/
COPY backend/ backend/
COPY docker/index.html index.html
COPY docker/start.sh /usr/local/bin/start-sofra

# config.php is not in Git: in the image it is the template, which reads the environment variables
RUN cd backend && composer install --no-dev --no-interaction --optimize-autoloader \
    && cp config/config.example.php config/config.php \
    && mkdir -p logs && chown -R www-data:www-data logs \
    && chmod +x /usr/local/bin/start-sofra

CMD ["start-sofra"]
