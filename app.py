from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
import joblib
import zipfile
from catboost import CatBoostRegressor
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent

BASE_DIR = Path(__file__).resolve().parent.parent

FRONTEND_DIST = BASE_DIR / "frontend" / "dist"
MODEL_DIR = BASE_DIR / "models"
DATA_FILE = BASE_DIR / "data" / "residential_sales.csv"
ZIP_FILE = BASE_DIR / "data" / "residential_sales.zip"

app = Flask(
    __name__,
    static_folder=str(FRONTEND_DIST / "assets"),
    static_url_path="/assets"
)

CORS(app)


if not DATA_FILE.exists():
    with zipfile.ZipFile(ZIP_FILE, "r") as zip_ref:
        zip_ref.extract("residential_sales.csv", DATA_FILE.parent)

model = CatBoostRegressor()
model.load_model(str(MODEL_DIR / "real_estate_model.cbm"))

features = joblib.load(str(MODEL_DIR / "model_features.pkl"))


@app.route("/")
def home():
    return send_from_directory(FRONTEND_DIST, "index.html")


@app.route("/health")
def health():
    return jsonify({"status": "Backend connected"})


@app.route("/model-metrics")
def model_metrics():
    return jsonify({
        "mae": 204967.28,
        "rmse": 423576.25,
        "r2_score": 0.5245,
        "training_algorithm": "CatBoost Regressor",
        "training_states": ["IL", "NY", "PA"]
    })


@app.route("/feature-importance")
def feature_importance():
    try:
        df = pd.read_csv(str(MODEL_DIR / "feature_importance.csv"))
        return jsonify({
            "features": df.to_dict(orient="records")
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/market-analysis")
def market_analysis():
    try:
        df = pd.read_csv(str(MODEL_DIR / "market_analysis.csv"))
        return jsonify({
            "market_data": df.to_dict(orient="records")
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/properties")
def properties():
    try:
        df = pd.read_csv(str(DATA_FILE))
        total_records = len(df)
        df = df.sort_values("sale_date", ascending=False)

        columns = [
            "city", "state_sale", "property_type",
            "sale_price", "sale_date", "bedrooms",
            "bathrooms", "building_sqft"
        ]

        df = df[columns].head(100).fillna("N/A")

        return jsonify({
            "total_records": total_records,
            "properties": df.to_dict(orient="records")
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()

        input_data = pd.DataFrame([{
            feature: data[feature] for feature in features
        }])

        prediction = model.predict(input_data)[0]

        return jsonify({
            "predicted_price": round(float(prediction), 2),
            "currency": "USD"
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/comparable-sales")
def comparable_sales():
    try:
        df = pd.read_csv(str(DATA_FILE))

        city = request.args.get("city")
        state = request.args.get("state")
        property_type = request.args.get("property_type")

        if city:
            df = df[df["city"].str.lower() == city.lower()]

        if state:
            df = df[df["state_sale"].str.upper() == state.upper()]

        if property_type:
            df = df[df["property_type"] == property_type]

        total_matches = len(df)

        df = df.sort_values("sale_date", ascending=False)

        columns = [
            "city", "state_sale", "property_type",
            "sale_price", "sale_date", "bedrooms",
            "bathrooms", "building_sqft"
        ]

        result = df[columns].head(100).fillna("N/A")

        return jsonify({
            "total_matches": total_matches,
            "comparable_sales": result.to_dict(orient="records")
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/cities", methods=["GET"])
def get_cities():
    state = request.args.get("state")

    if state not in ["IL", "NY", "PA"]:
        return jsonify({"cities": []})

    df = pd.read_csv(str(DATA_FILE))

    cities = (
        df[df["state_sale"] == state]["city"]
        .dropna()
        .astype(str)
        .str.strip()
    )

    cities = sorted([
        city for city in cities.unique()
        if city.lower() not in ["unknown", "unic", "chgo"]
        and city != ""
    ])

    return jsonify({"cities": cities})

@app.route("/<path:path>")
def serve_frontend(path):
    file_path = FRONTEND_DIST / path

    if file_path.exists():
        return send_from_directory(FRONTEND_DIST, path)

    return send_from_directory(FRONTEND_DIST, "index.html")
if __name__ == "__main__":
    app.run(debug=True, port=5000)