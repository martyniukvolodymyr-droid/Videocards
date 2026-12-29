import re
import sqlite3
from contextlib import closing
from pathlib import Path

from flask import Flask, render_template, request

app = Flask(__name__, static_url_path="")
DB = Path(__file__).parent / "messages.db"


def connect():
    db = sqlite3.connect(DB)
    db.row_factory = sqlite3.Row
    return db


def create_table():
    with closing(connect()) as db, db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
            )
        """)

@app.get("/")
def home():
    return app.send_static_file("index.html")


@app.post("/send")
def send():
    name = request.form.get("name", "").strip()
    email = request.form.get("email", "").strip()
    message = request.form.get("message", "").strip()

    if not name or not email or not message:
        return {"error": "Заповніть усі поля"}, 400
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        return {"error": "Некоректний email"}, 400
    if len(name) > 50 or len(email) > 100 or len(message) > 500:
        return {"error": "Занадто довгий текст"}, 400

    try:
        with closing(connect()) as db, db:
            db.execute(
                "INSERT INTO messages (name, email, message) VALUES (?, ?, ?)",
                (name, email, message),
            )
    except sqlite3.Error:
        return {"error": "Не вдалося зберегти повідомлення"}, 500

    return {"success": "Повідомлення збережено!"}, 201


@app.get("/messages")
def messages():
    with closing(connect()) as db:
        rows = db.execute("SELECT * FROM messages ORDER BY id DESC").fetchall()
    return render_template("messages.html", messages=rows)


create_table()

if __name__ == "__main__":
    app.run(debug=True)