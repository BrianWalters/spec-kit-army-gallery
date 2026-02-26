FROM nginx:alpine AS builder

RUN apk add --no-cache \
    git \
    build-base \
    pcre-dev \
    zlib-dev \
    linux-headers \
    openssl-dev

RUN NGINX_VERSION=$(nginx -v 2>&1 | sed 's/.*\///' ) \
    && wget "http://nginx.org/download/nginx-${NGINX_VERSION}.tar.gz" \
    && tar -xzf "nginx-${NGINX_VERSION}.tar.gz"

RUN git clone --recurse-submodules https://github.com/google/ngx_brotli.git /tmp/ngx_brotli

RUN NGINX_VERSION=$(nginx -v 2>&1 | sed 's/.*\///' ) \
    && cd "nginx-${NGINX_VERSION}" \
    && ./configure \
        --with-compat \
        --add-dynamic-module=/tmp/ngx_brotli \
    && make modules


FROM nginx:alpine

COPY --from=builder /nginx-*/objs/ngx_http_brotli_filter_module.so /usr/lib/nginx/modules/
COPY --from=builder /nginx-*/objs/ngx_http_brotli_static_module.so /usr/lib/nginx/modules/
COPY nginx.conf /etc/nginx/nginx.conf
