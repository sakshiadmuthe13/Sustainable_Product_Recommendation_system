import pickle
import os
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "product_recommendation_model")

similarity = pickle.load(open(os.path.join(MODEL_PATH, "similarity.pkl"), "rb"))
df = pickle.load(open(os.path.join(MODEL_PATH, "products.pkl"), "rb"))


def search_product(product_name):
    result = df[df["name"].str.contains(product_name, case=False, na=False)]
    return result.head(5).to_dict(orient="records")


def recommend_products(product_name):

    product_index = df[df["name"].str.contains(product_name, case=False, na=False)].index

    if len(product_index) == 0:
        return []

    index = product_index[0]

    distances = list(enumerate(similarity[index]))
    distances = sorted(distances, key=lambda x: x[1], reverse=True)[1:6]

    recommendations = []

    for i in distances:
        recommendations.append(df.iloc[i[0]].to_dict())

    return recommendations