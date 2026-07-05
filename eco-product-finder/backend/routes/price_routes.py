from flask import Blueprint, request, jsonify
import os

price_bp = Blueprint("price", __name__, url_prefix="/api")


def _get_env(key):
    value = os.getenv(key, "").strip()
    return value if value else None


def _config_status():
    return {
        "flipkart": bool(_get_env("FLIPKART_AFFILIATE_ID") and _get_env("FLIPKART_AFFILIATE_TOKEN")),
        "amazon": bool(_get_env("AMAZON_ACCESS_KEY") and _get_env("AMAZON_SECRET_KEY") and _get_env("AMAZON_PARTNER_TAG")),
        "nykaa": bool(_get_env("NYKAA_API_KEY")),
    }


@price_bp.route("/price-compare")
def price_compare():
    query = request.args.get("q", "").strip()
    if not query:
        return jsonify({"query": query, "configured": _config_status(), "offers": []})

    # Stubs until API keys are provided.
    # When keys are set, replace this with real API calls and normalization.
    return jsonify({
        "query": query,
        "configured": _config_status(),
        "offers": [],
        "message": "Price comparison is not configured yet. Add affiliate API keys in environment variables.",
    })
