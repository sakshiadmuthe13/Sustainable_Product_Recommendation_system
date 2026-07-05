import json
import os
from datetime import datetime
from typing import List, Dict, Any

from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "database")
USERS_PATH = os.path.join(DATA_DIR, "users.json")

DEFAULT_ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@ecochoice.com")
DEFAULT_ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "Admin@123")
ADMIN_EMAILS = os.getenv(
    "ADMIN_EMAILS",
    "admin@ecochoice.com,sakshidodal1008@gmail.com"
)
ADMIN_ALLOWLIST = {e.strip().lower() for e in ADMIN_EMAILS.split(",") if e.strip()}


def _ensure_users_file():
    os.makedirs(DATA_DIR, exist_ok=True)
    if os.path.exists(USERS_PATH):
        return
    now = datetime.utcnow().isoformat()
    seed = [
        {
            "id": "admin-1",
            "name": "Admin",
            "email": DEFAULT_ADMIN_EMAIL.lower(),
            "password_hash": generate_password_hash(DEFAULT_ADMIN_PASSWORD),
            "role": "admin",
            "created_at": now,
        }
    ]
    with open(USERS_PATH, "w", encoding="utf-8") as f:
        json.dump(seed, f, indent=2)


def _load_users() -> List[Dict[str, Any]]:
    _ensure_users_file()
    try:
        with open(USERS_PATH, "r", encoding="utf-8") as f:
            users = json.load(f)
        # Enforce admin allowlist: downgrade any non-allowed admin to user
        changed = False
        for u in users:
            if u.get("role") == "admin" and u.get("email") not in ADMIN_ALLOWLIST:
                u["role"] = "user"
                changed = True
        if changed:
            _save_users(users)
        return users
    except Exception:
        return []


def _save_users(users: List[Dict[str, Any]]) -> None:
    os.makedirs(DATA_DIR, exist_ok=True)
    with open(USERS_PATH, "w", encoding="utf-8") as f:
        json.dump(users, f, indent=2)


def _public_user(user: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": user.get("id"),
        "name": user.get("name"),
        "email": user.get("email"),
        "role": user.get("role", "user"),
    }


def _ensure_search_history(user: Dict[str, Any]) -> None:
    if "search_history" not in user or not isinstance(user.get("search_history"), list):
        user["search_history"] = []


def _ensure_wishlist(user: Dict[str, Any]) -> None:
    if "wishlist" not in user or not isinstance(user.get("wishlist"), list):
        user["wishlist"] = []


def _admin_count(users: List[Dict[str, Any]]) -> int:
    return sum(1 for u in users if u.get("role") == "admin")


@auth_bp.route("/login", methods=["POST"])
def login():
    payload = request.get_json(silent=True) or {}
    email = str(payload.get("email", "")).strip().lower()
    password = str(payload.get("password", ""))
    role = str(payload.get("role", "")).strip().lower()

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    users = _load_users()
    user = next((u for u in users if u.get("email") == email), None)
    if not user or not check_password_hash(user.get("password_hash", ""), password):
        return jsonify({"error": "Invalid credentials."}), 401
    if role and user.get("role") != role:
        return jsonify({"error": "Role not permitted for this account."}), 403
    if user.get("role") == "admin" and user.get("email") not in ADMIN_ALLOWLIST:
        return jsonify({"error": "Admin access not allowed for this account."}), 403

    return jsonify({"user": _public_user(user)})


@auth_bp.route("/register", methods=["POST"])
def register():
    payload = request.get_json(silent=True) or {}
    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip().lower()
    password = str(payload.get("password", ""))
    role = str(payload.get("role", "user")).strip().lower()

    if not name or not email or not password:
        return jsonify({"error": "Name, email, and password are required."}), 400
    if role not in ("admin", "user"):
        role = "user"
    if role == "admin":
        return jsonify({"error": "Admin registration is disabled."}), 403
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters."}), 400

    users = _load_users()
    if any(u.get("email") == email for u in users):
        return jsonify({"error": "Email already registered."}), 409

    now = datetime.utcnow().isoformat()
    new_user = {
        "id": f"user-{int(datetime.utcnow().timestamp() * 1000)}",
        "name": name,
        "email": email,
        "password_hash": generate_password_hash(password),
        "role": role,
        "created_at": now,
    }
    users.append(new_user)
    _save_users(users)

    return jsonify({"user": _public_user(new_user)}), 201


@auth_bp.route("/users", methods=["GET"])
def list_users():
    users = _load_users()
    public = [_public_user(u) for u in users]
    return jsonify(public)


@auth_bp.route("/users/<user_id>", methods=["PUT"])
def update_user(user_id):
    payload = request.get_json(silent=True) or {}
    users = _load_users()

    user = next((u for u in users if str(u.get("id")) == str(user_id)), None)
    if not user:
        return jsonify({"error": "User not found."}), 404

    new_name = payload.get("name")
    new_email = payload.get("email")
    new_role = payload.get("role")

    if new_email:
        new_email = str(new_email).strip().lower()
        if new_email != user.get("email") and any(u.get("email") == new_email for u in users):
            return jsonify({"error": "Email already exists."}), 409
        if user.get("role") == "admin" and new_email not in ADMIN_ALLOWLIST:
            return jsonify({"error": "Email not allowed for admin role."}), 403
        user["email"] = new_email

    if new_name is not None:
        user["name"] = str(new_name).strip()

    if new_role in ("admin", "user"):
        if user.get("role") == "admin" and new_role != "admin":
            if _admin_count(users) <= 1:
                return jsonify({"error": "At least one admin must remain."}), 400
        if new_role == "admin" and user.get("email") not in ADMIN_ALLOWLIST:
            return jsonify({"error": "Email not allowed for admin role."}), 403
        user["role"] = new_role

    _save_users(users)
    return jsonify(_public_user(user))


@auth_bp.route("/users/<user_id>", methods=["DELETE"])
def delete_user(user_id):
    users = _load_users()
    user = next((u for u in users if str(u.get("id")) == str(user_id)), None)
    if not user:
        return jsonify({"error": "User not found."}), 404

    if user.get("role") == "admin" and _admin_count(users) <= 1:
        return jsonify({"error": "Cannot delete the last admin."}), 400

    users = [u for u in users if str(u.get("id")) != str(user_id)]
    _save_users(users)
    return jsonify({"status": "deleted", "user_id": user_id})


@auth_bp.route("/users/<user_id>/search-history", methods=["GET"])
def get_search_history(user_id):
    users = _load_users()
    user = next((u for u in users if str(u.get("id")) == str(user_id)), None)
    if not user:
        return jsonify({"error": "User not found."}), 404
    _ensure_search_history(user)
    return jsonify(user.get("search_history", []))


@auth_bp.route("/users/<user_id>/search-history", methods=["POST"])
def add_search_history(user_id):
    payload = request.get_json(silent=True) or {}
    query = str(payload.get("query", "")).strip()
    clicked = str(payload.get("clicked", "")).strip()
    if not query:
        return jsonify({"error": "Query is required."}), 400

    users = _load_users()
    user = next((u for u in users if str(u.get("id")) == str(user_id)), None)
    if not user:
        return jsonify({"error": "User not found."}), 404
    _ensure_search_history(user)

    entry = {
        "query": query,
        "clicked": clicked,
        "timestamp": datetime.utcnow().isoformat(),
    }
    history = user.get("search_history", [])
    history.insert(0, entry)
    # keep last 50 searches
    user["search_history"] = history[:50]
    _save_users(users)
    return jsonify({"status": "added"})


@auth_bp.route("/users/<user_id>/search-history", methods=["DELETE"])
def clear_search_history(user_id):
    users = _load_users()
    user = next((u for u in users if str(u.get("id")) == str(user_id)), None)
    if not user:
        return jsonify({"error": "User not found."}), 404
    user["search_history"] = []
    _save_users(users)
    return jsonify({"status": "cleared"})


@auth_bp.route("/users/<user_id>/wishlist", methods=["GET"])
def get_wishlist(user_id):
    users = _load_users()
    user = next((u for u in users if str(u.get("id")) == str(user_id)), None)
    if not user:
        return jsonify({"error": "User not found."}), 404
    _ensure_wishlist(user)
    return jsonify(user.get("wishlist", []))


@auth_bp.route("/users/<user_id>/wishlist", methods=["POST"])
def add_wishlist(user_id):
    payload = request.get_json(silent=True) or {}
    product_id = str(payload.get("product_id", "")).strip()
    if not product_id:
        return jsonify({"error": "product_id is required."}), 400

    users = _load_users()
    user = next((u for u in users if str(u.get("id")) == str(user_id)), None)
    if not user:
        return jsonify({"error": "User not found."}), 404
    _ensure_wishlist(user)
    wishlist = user.get("wishlist", [])
    if product_id not in wishlist:
        wishlist.insert(0, product_id)
    user["wishlist"] = wishlist
    _save_users(users)
    return jsonify({"status": "added"})


@auth_bp.route("/users/<user_id>/wishlist/<product_id>", methods=["DELETE"])
def remove_wishlist(user_id, product_id):
    users = _load_users()
    user = next((u for u in users if str(u.get("id")) == str(user_id)), None)
    if not user:
        return jsonify({"error": "User not found."}), 404
    _ensure_wishlist(user)
    user["wishlist"] = [pid for pid in user.get("wishlist", []) if str(pid) != str(product_id)]
    _save_users(users)
    return jsonify({"status": "removed"})


@auth_bp.route("/users/<user_id>/password", methods=["PUT"])
def update_password(user_id):
    payload = request.get_json(silent=True) or {}
    current_password = str(payload.get("current_password", ""))
    new_password = str(payload.get("new_password", ""))

    if not current_password or not new_password:
        return jsonify({"error": "Current and new password are required."}), 400
    if len(new_password) < 8:
        return jsonify({"error": "Password must be at least 8 characters."}), 400

    users = _load_users()
    user = next((u for u in users if str(u.get("id")) == str(user_id)), None)
    if not user:
        return jsonify({"error": "User not found."}), 404

    if not check_password_hash(user.get("password_hash", ""), current_password):
        return jsonify({"error": "Current password is incorrect."}), 401

    user["password_hash"] = generate_password_hash(new_password)
    _save_users(users)
    return jsonify({"status": "updated"})
