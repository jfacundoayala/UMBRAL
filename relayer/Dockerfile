# The official image plus the Channels plugin.
FROM openzeppelin/openzeppelin-relayer:v1.10.0
COPY --chown=nonroot:nonroot plugin /app/plugins/channel
RUN cd /app/plugins/channel && npm ci --omit=dev --ignore-scripts --no-audit --no-fund
