# ─── Nginx Reverse-Proxy ─────────────────────────────────────────────────────
#  • Minimal alpine image
#  • Add curl for health-check only
#  • No extra packages, no shell access needed in prod
# ─────────────────────────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS runtime

# curl is needed for the docker-compose healthcheck
RUN apk add --no-cache curl

# Remove the default Nginx welcome page / config
RUN rm -rf /etc/nginx/conf.d/default.conf

# Copy custom config
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD curl -f http://localhost/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
