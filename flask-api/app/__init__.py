from flask import Flask
from flask_cors import CORS
import redis
import psycopg2
import os

def create_app():
    app = Flask(__name__)
    CORS(app)

    app.redis = redis.Redis(
        host=os.environ.get("REDIS_HOST", "redis"),
        port=6379,
        decode_responses=True
    )

    app.db = psycopg2.connect(
        host=os.environ.get("POSTGRES_HOST", "postgres"),
        database=os.environ.get("POSTGRES_DB", "metricsdb"),
        user=os.environ.get("POSTGRES_USER", "admin"),
        password=os.environ.get("POSTGRES_PASSWORD", "secret")
    )

    from app.models import init_db
    init_db(app.db)

    from app.routes import api
    app.register_blueprint(api)

    return app
