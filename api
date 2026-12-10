
import os
from datetime import timedelta

import psycopg2
from flask import (
    Flask, render_template, request,
    redirect, url_for, session
)
from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

# مسارات ملفات المشروع
BASE_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..")
)

app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "template"),
    static_folder=os.path.join(BASE_DIR, "static"),
    static_url_path="/static"
)

# إعدادات الأمان
SECRET_KEY = os.environ.get("SECRET_KEY")

if not SECRET_KEY:
    raise RuntimeError("SECRET_KEY is missing!")

app.config.update(
    SECRET_KEY=SECRET_KEY,
    PERMANENT_SESSION_LIFETIME=timedelta(days=7),
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SECURE=os.environ.get("VERCEL") == "1",
    SESSION_COOKIE_SAMESITE="Lax"
)


# الاتصال بقاعدة البيانات

def connect():
    database_url = (
        os.environ.get("NEON_DATABASE_URL")
        or os.environ.get("DATABASE_URL")
    )

    if not database_url:
        raise RuntimeError("Database URL is missing")

    return psycopg2.connect(database_url, sslmode="require")



# الصفحة الرئيسية
@app.route("/")
def home():
    return render_template("index.html")


# إنشاء حساب
@app.route("/register", methods=["GET", "POST"])
def register():

    if request.method == "GET":
        return render_template("register.html")

    username = request.form.get("username", "").strip()
    password = request.form.get("password", "")

    if not username or not password:
        return "من فضلك أدخل اسم المستخدم وكلمة المرور", 400

    if len(username) > 50:
        return "اسم المستخدم طويل جدًا", 400

    if len(password) < 8:
        return "كلمة المرور يجب أن تكون 8 أحرف على الأقل", 400

    password_hash = generate_password_hash(password)

    db = None

    try:
        db = connect()

        with db:
            with db.cursor() as cursor:

                cursor.execute(
                    """
                    INSERT INTO users (username, password_hash)
                    VALUES (%s, %s)
                    ON CONFLICT (username) DO NOTHING
                    RETURNING id
                    """,
                    (username, password_hash)
                )

                user = cursor.fetchone()

        if user is None:
            return "اسم المستخدم موجود بالفعل", 409

        return redirect(url_for("login"))

    except psycopg2.Error:
        app.logger.exception("Registration database error")
        return "حدث خطأ أثناء إنشاء الحساب", 503

    finally:
        if db:
            db.close()


# تسجيل الدخول
@app.route("/login", methods=["GET", "POST"])
def login():

    if request.method == "GET":
        return render_template("login.html")

    username = request.form.get("username", "").strip()
    password = request.form.get("password", "")

    if not username or not password:
        return "أدخل بيانات تسجيل الدخول", 400

    db = None

    try:
        db = connect()

        with db:
            with db.cursor() as cursor:

                cursor.execute(
                    """
                    SELECT id, password_hash
                    FROM users
                    WHERE username = %s
                    """,
                    (username,)
                )

                user = cursor.fetchone()

    except psycopg2.Error:
        app.logger.exception("Login database error")
        return "تعذر الاتصال بقاعدة البيانات", 503

    finally:
        if db:
            db.close()

    # التحقق من كلمة المرور
    if user and check_password_hash(user[1], password):

        session.clear()
        session.permanent = True
        session["user_id"] = user[0]
        session["username"] = username

        return redirect(url_for("home_page"))

    return "اسم المستخدم أو كلمة المرور غير صحيحة", 401


# الصفحة الخاصة بالمستخدم
@app.route("/home")
def home_page():

    if "user_id" not in session:
        return redirect(url_for("login"))

    return render_template("home.html")


# تسجيل الخروج
@app.route("/logout")
def logout():

    session.clear()

    return redirect(url_for("login"))


# صفحة من نحن
@app.route("/about")
def about():

    return render_template("about.html")