from flask import Blueprint, request, jsonify
import os
import re
import pandas as pd
from datetime import datetime
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from utils.helper import recommend_products

product_bp = Blueprint("product", __name__, url_prefix="/api")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "product_recommendation_model", "cosmetics_data.csv")

DEFAULT_COLUMNS = [
    "product_id",
    "name",
    "brand",
    "brand_origin",
    "category",
    "subcategory",
    "description",
    "price",
    "mrp",
    "discount_percent",
    "rating",
    "num_reviews",
    "reviews_text",
    "verified_purchase_percent",
    "ingredients",
    "ingredient_count",
    "harmful_ingredients",
    "certifications",
    "certification_count",
    "eco_features",
    "eco_feature_count",
    "sustainability_score",
    "eco_label",
    "user_added",
    "packaging",
    "target_type",
    "concerns",
    "in_stock",
    "product_url",
    "image_url",
    "manufacturing_date",
    "expiry_months",
    "date_added",
    "last_updated",
]

try:
    df = pd.read_csv(DATA_PATH)
except Exception:
    df = pd.DataFrame(columns=DEFAULT_COLUMNS)

_vectorizer = None
_clf = None

HARMFUL_KEYWORDS = [
    "paraben",
    "sulfate",
    "sulphate",
    "sls",
    "sodium lauryl",
    "formaldehyde",
    "phthalate",
    "triclosan",
    "oxybenzone",
    "lead",
    "mineral oil",
    "silicone",
]


def _clean_item(text):
    text = str(text).strip()
    # remove common bullet artifacts
    text = text.replace("â€¢", "").replace("•", "")
    text = re.sub(r"^[^A-Za-z0-9]+", "", text)
    return text.strip()


def _is_nan(value):
    try:
        return pd.isna(value)
    except Exception:
        return False


def _safe_text(value):
    if _is_nan(value):
        return ""
    if value is None:
        return ""
    return str(value)


def _safe_number(value, default=0):
    if _is_nan(value) or value is None or value == "":
        return default
    try:
        return float(value)
    except Exception:
        return default


def _split_list(value):
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return []
    if isinstance(value, list):
        return [_clean_item(v) for v in value if _clean_item(v)]
    text = str(value).strip()
    if not text:
        return []
    # split on comma/semicolon/pipe
    parts = re.split(r"[;,|]", text)
    cleaned = []
    for part in parts:
        item = _clean_item(part)
        if item:
            cleaned.append(item)
    return cleaned


def _infer_harmful_ingredients(ingredients):
    found = []
    for ing in ingredients:
        lower = ing.lower()
        for kw in HARMFUL_KEYWORDS:
            if kw in lower:
                found.append(ing)
                break
    return found


def _build_text(row):
    parts = [
        row.get("name", ""),
        row.get("brand", ""),
        row.get("category", ""),
        row.get("description", ""),
        row.get("ingredients", ""),
        row.get("certifications", ""),
        row.get("concerns", ""),
    ]
    return " ".join([str(p) for p in parts if p is not None])


def _init_ml():
    global _vectorizer, _clf
    if df.empty or "eco_label" not in df.columns:
        return
    labels = df["eco_label"].astype(str).str.lower()
    valid_mask = labels.isin(["green", "yellow", "red"])
    if valid_mask.sum() < 10:
        return
    texts = df.loc[valid_mask].apply(_build_text, axis=1).tolist()
    y = labels.loc[valid_mask].tolist()
    try:
        vectorizer = TfidfVectorizer(stop_words="english", max_features=5000)
        X = vectorizer.fit_transform(texts)
        clf = LogisticRegression(max_iter=200)
        clf.fit(X, y)
        _vectorizer = vectorizer
        _clf = clf
    except Exception:
        _vectorizer = None
        _clf = None


_init_ml()


def _map_eco_label(label, score):
    label_text = str(label).strip().lower()
    if label_text in ("green", "safe"):
        return "safe"
    if label_text in ("yellow", "moderate"):
        return "moderate"
    if label_text in ("red", "unsafe"):
        return "unsafe"
    try:
        score_val = float(score)
    except Exception:
        score_val = 50.0
    if score_val >= 70:
        return "safe"
    if score_val >= 40:
        return "moderate"
    return "unsafe"


def _label_from_score(score_label):
    label = str(score_label or "").strip().lower()
    if label in ("safe", "green"):
        return "Green"
    if label in ("moderate", "yellow"):
        return "Yellow"
    if label in ("unsafe", "red"):
        return "Red"
    return "Yellow"


def _ensure_columns(frame: pd.DataFrame) -> pd.DataFrame:
    for col in DEFAULT_COLUMNS:
        if col not in frame.columns:
            frame[col] = ""
    return frame


def _persist_df():
    global df
    df = _ensure_columns(df)
    df.to_csv(DATA_PATH, index=False)


def _next_product_id():
    if df.empty or "product_id" not in df.columns:
        return "IND-COS-00001"
    ids = df["product_id"].astype(str)
    nums = []
    for value in ids:
        match = re.search(r"(\d+)$", value)
        if match:
            nums.append(int(match.group(1)))
    next_num = (max(nums) + 1) if nums else 1
    return f"IND-COS-{next_num:05d}"


def _ml_score_for_row(row):
    if _vectorizer is None or _clf is None:
        return None
    text = _build_text(row)
    try:
        probs = _clf.predict_proba(_vectorizer.transform([text]))[0]
        classes = list(_clf.classes_)
        prob_map = {cls: prob for cls, prob in zip(classes, probs)}
        green = prob_map.get("green", 0.0)
        yellow = prob_map.get("yellow", 0.0)
        red = prob_map.get("red", 0.0)
        score = round((green * 100) + (yellow * 55) + (red * 25), 2)
        # ensure label is consistent with score thresholds
        if score >= 70:
            label = "green"
        elif score >= 40:
            label = "yellow"
        else:
            label = "red"
        confidence = round(max(green, yellow, red), 3)
        return {"label": label, "score": score, "confidence": confidence}
    except Exception:
        return None


def _to_product_dict(row, use_ml=False):
    eco_score_value = _safe_number(row.get("sustainability_score", 50), 50)
    eco_score = _map_eco_label(row.get("eco_label", ""), eco_score_value)
    ingredients = _split_list(row.get("ingredients", ""))
    harmful = _split_list(row.get("harmful_ingredients", ""))
    if not harmful:
        harmful = _infer_harmful_ingredients(ingredients)
    concerns = _split_list(row.get("concerns", ""))
    if use_ml and str(row.get("user_added", "")).lower() not in ("1", "true", "yes"):
        ml = _ml_score_for_row(row)
        if ml:
            eco_score_value = ml["score"]
            eco_score = _map_eco_label(ml["label"], eco_score_value)
    return {
        "id": str(row.get("product_id", row.get("id", row.get("name", "")))),
        "name": _safe_text(row.get("name", "")),
        "brand": _safe_text(row.get("brand", "")),
        "category": _safe_text(row.get("category", "")),
        "ecoScore": eco_score,
        "ecoScoreValue": _safe_number(eco_score_value, 50.0),
        "rating": _safe_number(row.get("rating", 0), 0.0),
        "ratingCount": int(_safe_number(row.get("num_reviews", 0), 0)),
        "description": _safe_text(row.get("description", "")),
        "ingredients": ingredients,
        "harmfulIngredients": harmful,
        "concerns": concerns,
        "certifications": _split_list(row.get("certifications", "")),
        "imageUrl": _safe_text(row.get("image_url", "")) or _safe_text(row.get("image", "")),
        "price": _safe_number(row.get("price", row.get("mrp", 0)), 0.0),
    }


def _to_product_dict_from_model(row):
    eco_score_value = _safe_number(row.get("sustainability_score", row.get("ecoScoreValue", 50)), 50)
    eco_score = _map_eco_label(row.get("eco_label", row.get("ecoScore", "")), eco_score_value)
    ingredients = _split_list(row.get("ingredients", ""))
    harmful = _split_list(row.get("harmful_ingredients", row.get("harmfulIngredients", "")))
    if not harmful:
        harmful = _infer_harmful_ingredients(ingredients)
    return {
        "id": str(row.get("product_id", row.get("id", row.get("name", "")))),
        "name": _safe_text(row.get("name", "")),
        "brand": _safe_text(row.get("brand", "")),
        "category": _safe_text(row.get("category", "")),
        "ecoScore": eco_score,
        "ecoScoreValue": _safe_number(eco_score_value, 50.0),
        "rating": _safe_number(row.get("rating", 0), 0.0),
        "ratingCount": int(_safe_number(row.get("num_reviews", row.get("ratingCount", 0)), 0)),
        "description": _safe_text(row.get("description", "")),
        "ingredients": ingredients,
        "harmfulIngredients": harmful,
        "concerns": _split_list(row.get("concerns", "")),
        "certifications": _split_list(row.get("certifications", "")),
        "imageUrl": _safe_text(row.get("image_url", row.get("imageUrl", ""))),
        "price": _safe_number(row.get("price", 0), 0.0),
    }


@product_bp.route("/health")
def health():
    return jsonify({"status": "ok", "products_loaded": len(df)})


@product_bp.route("/products/search")
def search_products():
    query = request.args.get("q", "") or request.args.get("product", "")
    limit = int(request.args.get("limit", 50))
    use_ml = request.args.get("use_ml", "0") in ("1", "true", "yes")

    if df.empty:
        return jsonify([])

    if query:
        mask = (
            df["name"].str.contains(query, case=False, na=False)
            | df.get("brand", "").astype(str).str.contains(query, case=False, na=False)
            | df.get("category", "").astype(str).str.contains(query, case=False, na=False)
        )
        results = df[mask]
    else:
        results = df

    # Keep search results consistent with product details (no ML overrides)
    products = results.head(limit).apply(lambda r: _to_product_dict(r, use_ml=False), axis=1).tolist()
    return jsonify(products)


@product_bp.route("/products/<product_id>")
def get_product(product_id):
    if df.empty:
        return jsonify({"error": "Product database not loaded"}), 404

    match = df[df["product_id"].astype(str) == str(product_id)]
    if match.empty:
        match = df[df["name"].str.contains(str(product_id), case=False, na=False)]
    if match.empty:
        return jsonify({"error": "Product not found"}), 404

    # Use stored scores for product detail view (do not override with ML)
    product = _to_product_dict(match.iloc[0], use_ml=False)
    return jsonify(product)


@product_bp.route("/products/<product_id>/alternatives")
def get_alternatives(product_id):
    if df.empty:
        return jsonify([])

    match = df[df["product_id"].astype(str) == str(product_id)]
    if match.empty:
        match = df[df["name"].str.contains(str(product_id), case=False, na=False)]
    if match.empty:
        return jsonify([])

    row = match.iloc[0]
    name = str(row.get("name", "")).strip()
    category = str(row.get("category", "")).strip()
    subcategory = str(row.get("subcategory", "")).strip()
    name_lower = name.lower()
    type_keywords = []
    if "cleanser" in name_lower:
        type_keywords.append("cleanser")
    if "face wash" in name_lower or "facewash" in name_lower:
        type_keywords.extend(["face wash", "facewash"])
    if "toner" in name_lower:
        type_keywords.append("toner")
    if "serum" in name_lower:
        type_keywords.append("serum")
    if "cream" in name_lower:
        type_keywords.append("cream")
    current_score = _map_eco_label(row.get("eco_label", ""), row.get("sustainability_score", 50))
    # If already eco-friendly, no alternatives needed
    if current_score == "safe":
        return jsonify([])
    recs = recommend_products(name)
    products = [_to_product_dict_from_model(r) for r in recs]
    # keep only eco-friendly and same category
    filtered = []
    for p in products:
        if p.get("ecoScore") != "safe":
            continue
        if category and str(p.get("category", "")).strip() != category:
            continue
        if p.get("name") == name:
            continue
        if subcategory and str(p.get("subcategory", "")).strip() and str(p.get("subcategory", "")).strip() != subcategory:
            continue
        if type_keywords:
            candidate_name = str(p.get("name", "")).lower()
            if not any(kw in candidate_name for kw in type_keywords):
                continue
        filtered.append(p)
    # if we already have enough, return
    if len(filtered) >= 6:
        return jsonify(filtered[:6])

    # fallback: top products from same category (exclude the current product)
    fallback = df
    if category:
        fallback = fallback[fallback["category"].astype(str) == category]
    fallback = fallback[fallback["name"].astype(str) != name]
    if subcategory:
        fallback = fallback[fallback["subcategory"].astype(str) == subcategory]
    if "sustainability_score" in fallback.columns:
        fallback = fallback.sort_values("sustainability_score", ascending=False)
    extra = fallback.head(10).apply(lambda r: _to_product_dict(r), axis=1).tolist()
    for item in extra:
        if item.get("id") == str(product_id) or item.get("name") == name:
            continue
        if type_keywords:
            candidate_name = str(item.get("name", "")).lower()
            if not any(kw in candidate_name for kw in type_keywords):
                continue
        if all(item.get("id") != p.get("id") for p in filtered):
            filtered.append(item)
        if len(filtered) >= 6:
            return jsonify(filtered)

    # final fallback: top overall (exclude current product)
    fallback = df[df["name"].astype(str) != name]
    if "sustainability_score" in fallback.columns:
        fallback = fallback.sort_values("sustainability_score", ascending=False)
    extra = fallback.head(20).apply(lambda r: _to_product_dict(r), axis=1).tolist()
    for item in extra:
        if item.get("id") == str(product_id) or item.get("name") == name:
            continue
        if type_keywords:
            candidate_name = str(item.get("name", "")).lower()
            if not any(kw in candidate_name for kw in type_keywords):
                continue
        if all(item.get("id") != p.get("id") for p in filtered):
            filtered.append(item)
        if len(filtered) >= 6:
            break
    return jsonify(filtered)


@product_bp.route("/recommendations")
def get_recommendations():
    product_name = request.args.get("product", "")
    top_n = int(request.args.get("top_n", 8))

    if product_name:
        recs = recommend_products(product_name)
        products = [_to_product_dict_from_model(r) for r in recs]
        return jsonify(products)

    if df.empty:
        return jsonify([])

    if "eco_label" in df.columns:
        green = df[df["eco_label"].astype(str).str.lower() == "green"]
    else:
        green = df
    if "sustainability_score" in green.columns:
        green = green.sort_values("sustainability_score", ascending=False)
    products = green.head(top_n).apply(lambda r: _to_product_dict(r), axis=1).tolist()
    return jsonify(products)


@product_bp.route("/stats")
def get_stats():
    if df.empty:
        return jsonify({"totalProducts": 0, "ecoFriendlyProducts": 0, "moderateProducts": 0, "unsafeProducts": 0})

    scores = df.apply(
        lambda r: _map_eco_label(r.get("eco_label", ""), r.get("sustainability_score", 50)),
        axis=1
    )
    total = len(scores)
    safe = int((scores == "safe").sum())
    moderate = int((scores == "moderate").sum())
    unsafe = int((scores == "unsafe").sum())
    return jsonify({
        "totalProducts": total,
        "ecoFriendlyProducts": safe,
        "moderateProducts": moderate,
        "unsafeProducts": unsafe,
    })


@product_bp.route("/products", methods=["POST"])
def add_product():
    global df
    payload = request.get_json(silent=True) or {}
    name = str(payload.get("name", "")).strip()
    brand = str(payload.get("brand", "")).strip()
    category = str(payload.get("category", "")).strip()

    if not name or not brand or not category:
        return jsonify({"error": "name, brand, and category are required"}), 400

    eco_score_label = payload.get("ecoScore", "")
    eco_score_value = payload.get("ecoScoreValue", 50)
    try:
        eco_score_value = float(eco_score_value)
    except Exception:
        eco_score_value = 50.0

    ingredients = payload.get("ingredients", [])
    if isinstance(ingredients, list):
        ingredients_text = " | ".join([str(i).strip() for i in ingredients if str(i).strip()])
    else:
        ingredients_text = str(ingredients).strip()

    certifications = payload.get("certifications", [])
    if isinstance(certifications, list):
        cert_text = " | ".join([str(c).strip() for c in certifications if str(c).strip()])
    else:
        cert_text = str(certifications).strip()

    concerns = payload.get("harmfulIngredients", [])
    if isinstance(concerns, list):
        concerns_text = " | ".join([str(c).strip() for c in concerns if str(c).strip()])
    else:
        concerns_text = str(concerns).strip()

    now_date = datetime.utcnow().strftime("%Y-%m-%d")
    now_ts = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")

    new_row = {
        "product_id": _next_product_id(),
        "name": name,
        "brand": brand,
        "brand_origin": payload.get("brand_origin", ""),
        "category": category,
        "subcategory": payload.get("subcategory", ""),
        "description": payload.get("description", ""),
        "price": payload.get("price", 0),
        "mrp": payload.get("mrp", payload.get("price", 0)),
        "discount_percent": payload.get("discount_percent", 0),
        "rating": 0,
        "num_reviews": 0,
        "reviews_text": "",
        "verified_purchase_percent": "",
        "ingredients": ingredients_text,
        "ingredient_count": len(ingredients) if isinstance(ingredients, list) else "",
        "harmful_ingredients": concerns_text,
        "certifications": cert_text,
        "certification_count": len(certifications) if isinstance(certifications, list) else "",
        "eco_features": "",
        "eco_feature_count": "",
        "sustainability_score": eco_score_value,
        "eco_label": _label_from_score(eco_score_label),
        "user_added": 1,
        "packaging": payload.get("packaging", ""),
        "target_type": payload.get("target_type", ""),
        "concerns": concerns_text,
        "in_stock": payload.get("in_stock", "Yes"),
        "product_url": payload.get("product_url", ""),
        "image_url": payload.get("imageUrl", payload.get("image_url", "")),
        "manufacturing_date": payload.get("manufacturing_date", ""),
        "expiry_months": payload.get("expiry_months", ""),
        "date_added": now_date,
        "last_updated": now_ts,
    }

    df = pd.concat([df, pd.DataFrame([new_row])], ignore_index=True)
    _persist_df()

    return jsonify(_to_product_dict(new_row)), 201


@product_bp.route("/products/<product_id>", methods=["DELETE"])
def delete_product(product_id):
    global df
    if df.empty or "product_id" not in df.columns:
        return jsonify({"error": "Product not found"}), 404
    mask = df["product_id"].astype(str) == str(product_id)
    if not mask.any():
        return jsonify({"error": "Product not found"}), 404
    df = df.loc[~mask].copy()
    _persist_df()
    return jsonify({"status": "deleted", "product_id": product_id})


@product_bp.route("/products/<product_id>", methods=["PUT"])
def update_product(product_id):
    global df
    payload = request.get_json(silent=True) or {}
    if df.empty or "product_id" not in df.columns:
        return jsonify({"error": "Product not found"}), 404

    mask = df["product_id"].astype(str) == str(product_id)
    if not mask.any():
        return jsonify({"error": "Product not found"}), 404

    df = _ensure_columns(df)
    idx = df.index[mask][0]

    def _val(key, default=""):
        return payload.get(key, default)

    if "name" in payload:
        df.at[idx, "name"] = str(_val("name", "")).strip()
    if "brand" in payload:
        df.at[idx, "brand"] = str(_val("brand", "")).strip()
    if "category" in payload:
        df.at[idx, "category"] = str(_val("category", "")).strip()
    if "description" in payload:
        df.at[idx, "description"] = _val("description", "")
    if "price" in payload:
        df.at[idx, "price"] = _val("price", 0)
        df.at[idx, "mrp"] = _val("mrp", _val("price", 0))
    if "imageUrl" in payload or "image_url" in payload:
        df.at[idx, "image_url"] = _val("imageUrl", _val("image_url", ""))

    if "ecoScore" in payload or "ecoScoreValue" in payload:
        eco_score_label = _val("ecoScore", df.at[idx, "eco_label"])
        eco_score_value = _val("ecoScoreValue", df.at[idx, "sustainability_score"])
        try:
            eco_score_value = float(eco_score_value)
        except Exception:
            eco_score_value = df.at[idx, "sustainability_score"]
        df.at[idx, "eco_label"] = _label_from_score(eco_score_label)
        df.at[idx, "sustainability_score"] = eco_score_value

    if "ingredients" in payload:
        ingredients = _val("ingredients", [])
        if isinstance(ingredients, list):
            df.at[idx, "ingredients"] = " | ".join([str(i).strip() for i in ingredients if str(i).strip()])
            df.at[idx, "ingredient_count"] = len(ingredients)
        else:
            df.at[idx, "ingredients"] = str(ingredients).strip()
    if "harmfulIngredients" in payload or "harmful_ingredients" in payload:
        concerns = _val("harmfulIngredients", _val("harmful_ingredients", []))
        if isinstance(concerns, list):
            df.at[idx, "harmful_ingredients"] = " | ".join([str(c).strip() for c in concerns if str(c).strip()])
        else:
            df.at[idx, "harmful_ingredients"] = str(concerns).strip()
        df.at[idx, "concerns"] = df.at[idx, "harmful_ingredients"]
    if "certifications" in payload:
        certs = _val("certifications", [])
        if isinstance(certs, list):
            df.at[idx, "certifications"] = " | ".join([str(c).strip() for c in certs if str(c).strip()])
            df.at[idx, "certification_count"] = len(certs)
        else:
            df.at[idx, "certifications"] = str(certs).strip()

    df.at[idx, "last_updated"] = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    _persist_df()

    updated = df.loc[idx].to_dict()
    return jsonify(_to_product_dict(updated))
