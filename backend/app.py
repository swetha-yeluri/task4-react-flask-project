from flask import Flask, jsonify, request
from flask_cors import CORS
from data import users_db
import uuid

app = Flask(__name__)
CORS(app)


def error_response(message, status_code):
    return jsonify({"error": message}), status_code


# GET /users - List all users (supports ?role= and ?search= query params)
@app.route("/users", methods=["GET"])
def get_users():
    role = request.args.get("role", "").strip().lower()
    search = request.args.get("search", "").strip().lower()

    result = list(users_db.values())

    if role:
        result = [u for u in result if u["role"].lower() == role]

    if search:
        result = [
            u for u in result
            if search in u["name"].lower()
            or search in u["email"].lower()
            or search in u["company"].lower()
        ]

    return jsonify(result), 200


# GET /users/<id> - Get single user
@app.route("/users/<user_id>", methods=["GET"])
def get_user(user_id):
    user = users_db.get(user_id)
    if not user:
        return error_response(f"User with id '{user_id}' not found.", 404)
    return jsonify(user), 200


# POST /users - Create new user
@app.route("/users", methods=["POST"])
def create_user():
    data = request.get_json()
    if not data:
        return error_response("Request body must be JSON.", 400)

    required_fields = ["name", "email", "role"]
    missing = [f for f in required_fields if not data.get(f, "").strip()]
    if missing:
        return error_response(f"Missing required fields: {', '.join(missing)}", 400)

    # Check duplicate email
    for u in users_db.values():
        if u["email"].lower() == data["email"].lower():
            return error_response("A user with this email already exists.", 409)

    valid_roles = ["Developer", "Designer", "Manager", "Tester", "DevOps"]
    if data["role"] not in valid_roles:
        return error_response(f"Role must be one of: {', '.join(valid_roles)}", 400)

    new_id = str(uuid.uuid4())
    new_user = {
        "id": new_id,
        "name": data["name"].strip(),
        "email": data["email"].strip(),
        "role": data["role"].strip(),
        "bio": data.get("bio", "").strip(),
        "company": data.get("company", "").strip(),
        "website": data.get("website", "").strip(),
    }
    users_db[new_id] = new_user
    return jsonify(new_user), 201


# PUT /users/<id> - Update user
@app.route("/users/<user_id>", methods=["PUT"])
def update_user(user_id):
    user = users_db.get(user_id)
    if not user:
        return error_response(f"User with id '{user_id}' not found.", 404)

    data = request.get_json()
    if not data:
        return error_response("Request body must be JSON.", 400)

    valid_roles = ["Developer", "Designer", "Manager", "Tester", "DevOps"]
    if "role" in data and data["role"] not in valid_roles:
        return error_response(f"Role must be one of: {', '.join(valid_roles)}", 400)

    # Check duplicate email (exclude current user)
    if "email" in data:
        for uid, u in users_db.items():
            if uid != user_id and u["email"].lower() == data["email"].lower():
                return error_response("A user with this email already exists.", 409)

    updatable = ["name", "email", "role", "bio", "company", "website"]
    for field in updatable:
        if field in data:
            user[field] = data[field].strip()

    users_db[user_id] = user
    return jsonify(user), 200


# DELETE /users/<id> - Delete user
@app.route("/users/<user_id>", methods=["DELETE"])
def delete_user(user_id):
    user = users_db.pop(user_id, None)
    if not user:
        return error_response(f"User with id '{user_id}' not found.", 404)
    return jsonify({"message": f"User '{user['name']}' deleted successfully."}), 200


# GET /roles - List all valid roles
@app.route("/roles", methods=["GET"])
def get_roles():
    return jsonify(["Developer", "Designer", "Manager", "Tester", "DevOps"]), 200


if __name__ == "__main__":
    app.run(debug=True, port=5000)
