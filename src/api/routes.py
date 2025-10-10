"""
This module takes care of starting the API Server, Loading the DB and Adding the endpoints
"""
from flask import Flask, request, jsonify, url_for, Blueprint
from api.models import db, User
from api.utils import generate_sitemap, APIException
from flask_cors import CORS
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity

api = Blueprint('api', __name__)

# Allow CORS requests to this API
CORS(api)


@api.route('/signup', methods=['POST'])
def signup():
    try:
        body = request.get_json()

        if not body.get('email') or not body.get('password'):
            return jsonify({"msg": "Email y contraseña son requeridos"}), 400
        
        user_exists = User.query.filter_by(email=body['email']).first()
        if user_exists:
            return jsonify({"msg": "El usuario ya existe"}), 400
        
        new_user = User(
            email=body['email'],
            is_active=True
        )
        new_user.set_password(body['password'])
        
        db.session.add(new_user)
        db.session.commit()
        
        return jsonify({"msg": "Usuario creado exitosamente", "user": new_user.serialize()}), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": "Error al crear usuario", "error": str(e)}), 500


@api.route('/login', methods=['POST'])
def login():
    try:
        body = request.get_json()

        if not body.get('email') or not body.get('password'):
            return jsonify({"msg": "Email y contraseña son requeridos"}), 400
        
        user = User.query.filter_by(email=body['email']).first()
        
        if not user or not user.check_password(body['password']):
            return jsonify({"msg": "Email o contraseña incorrectos"}), 401
        
        if not user.is_active:
            return jsonify({"msg": "Usuario inactivo"}), 401
        
        access_token = create_access_token(identity=str(user.id))
        
        return jsonify({
            "msg": "Login exitoso",
            "token": access_token,
            "user": user.serialize()
        }), 200
    
    except Exception as e:
        return jsonify({"msg": "Error en el login", "error": str(e)}), 500


@api.route('/private', methods=['GET'])
@jwt_required() 
def private():
    try:
        current_user_id = int(get_jwt_identity())
        
        user = User.query.get(current_user_id)
        
        if not user:
            return jsonify({"msg": "Usuario no encontrado"}), 404
        
        return jsonify({
            "msg": "Acceso a ruta privada exitoso",
            "user": user.serialize()
        }), 200
    
    except Exception as e:
        return jsonify({"msg": "Error al acceder a ruta privada", "error": str(e)}), 500