"""Main Flask application factory."""
from flask import Flask, render_template
from pathlib import Path

from app.api import api
from app.database import init_db


def create_app():
    """Create and configure the Flask application."""
    
    app = Flask(
        __name__,
        template_folder=str(Path(__file__).parent / "templates"),
        static_folder=str(Path(__file__).parent / "static"),
    )

    # Initialize database
    init_db()

    # Register blueprints
    app.register_blueprint(api)

    # Main UI route
    @app.route("/")
    def index():
        """Render the main UI."""
        return render_template("index.html")

    @app.route("/health")
    def health():
        """Health check endpoint."""
        return {"status": "ok"}

    return app
