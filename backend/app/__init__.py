from flask import Flask
from flask_cors import CORS
from .config import Config
from .db import supabase

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app)

    from .routes.health   import health_bp
    from .routes.auth     import auth_bp
    from .routes.cars     import cars_bp
    from .routes.pricing  import pricing_bp
    from .routes.bookings import bookings_bp
    from .routes.admin    import admin_bp
    from .routes.reviews  import reviews_bp

    app.register_blueprint(health_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(cars_bp)
    app.register_blueprint(pricing_bp)
    app.register_blueprint(bookings_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(reviews_bp)

    return app
