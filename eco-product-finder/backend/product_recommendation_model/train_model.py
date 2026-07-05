import pandas as pd
import pickle
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Load dataset
df = pd.read_csv("cosmetics_data.csv")

# Combine useful text columns
df["combined"] = df["brand"] + " " + df["category"] + " " + df["name"]

# Convert text to vectors
tfidf = TfidfVectorizer(stop_words="english")
tfidf_matrix = tfidf.fit_transform(df["combined"])

# Compute similarity
cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)

# Save model
pickle.dump(cosine_sim, open("similarity.pkl", "wb"))
pickle.dump(df, open("products.pkl", "wb"))

print("Model trained and saved!")