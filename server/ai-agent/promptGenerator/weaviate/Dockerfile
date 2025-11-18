FROM semitechnologies/weaviate:1.21.3

EXPOSE 8080

# Environment variables for Weaviate
ENV QUERY_DEFAULTS_LIMIT=25
ENV AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true
ENV PERSISTENCE_DATA_PATH=/var/lib/weaviate
ENV DEFAULT_VECTORIZER_MODULE=text2vec-openai
ENV ENABLE_MODULES=text2vec-openai

# Create data directory
RUN mkdir -p /var/lib/weaviate

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/v1/.well-known/ready || exit 1

CMD ["/bin/weaviate", "--host", "0.0.0.0", "--port", "8080", "--scheme", "http"]