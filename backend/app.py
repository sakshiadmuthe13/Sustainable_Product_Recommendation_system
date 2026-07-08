import os
from flask import Flask
from flask_cors import CORS
from routes.product_routes import product_bp
from routes.price_routes import price_bp
from routes.auth_routes import auth_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(product_bp)
app.register_blueprint(price_bp)
app.register_blueprint(auth_bp)

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
