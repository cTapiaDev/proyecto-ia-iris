import pandas as pd
import os
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import classification_report

iris = load_iris()
df = pd.DataFrame(iris.data, columns=iris.feature_names)
df['species'] = iris.target
df['species_name'] = df['species'].map({0: 'setosa', 1: 'versicolor', 2: 'virginica'})

X = iris.data
y = iris.target

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)

tree_clf = DecisionTreeClassifier(random_state=42)
tree_clf.fit(X_train, y_train)
y_pred_tree = tree_clf.predict(X_test)

print("--- Métricas: Árbol de Decisión ---")
print(classification_report(y_test, y_pred_tree, target_names=iris.target_names))

output_path = '../frontend/data/iris_data.json'
os.makedirs(os.path.dirname(output_path), exist_ok=True)
df.to_json(output_path, orient='records')
print(f"Datos exportados exitosamente a: {output_path}")