import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useGlobalReducer from "../hooks/useGlobalReducer";
import { apiActions } from "../store";

export const Private = () => {
  const { store, dispatch } = useGlobalReducer();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const validateUser = async () => {
      if (!store.token) {
        navigate("/login");
        return;
      }

      const result = await apiActions.validateToken(store.token);

      if (result.success) {
        if (!store.user) {
          dispatch({
            type: 'set_user',
            payload: result.data.user
          });
        }
        setLoading(false);
      } else {
        dispatch({ type: 'logout' });
        navigate("/login");
      }
    };

    validateUser();
  }, [store.token]);

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title text-center mb-4">
                Página Privada
              </h2>
              
              <div className="alert alert-success" role="alert">
                <h4 className="alert-heading">¡Bienvenido profe de 4Geeks!</h4>
                <p>Has accedido exitosamente a la página privada.</p>
                <hr />
                <p className="mb-0">
                  <strong>Email:</strong> {store.user?.email}
                </p>
                <p className="mb-0">
                  <strong>ID:</strong> {store.user?.id}
                </p>
              </div>

              <div className="text-center mt-4">
                <p>Su sesión está activa y su token JWT es válido.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};