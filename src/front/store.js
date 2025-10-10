const API_URL = import.meta.env.VITE_BACKEND_URL || "https://glorious-telegram-5g54vrwqwxxr2xqr-3001.app.github.dev/api";

export const initialStore = () => {
  return {
    message: null,
    todos: [
      {
        id: 1,
        title: "Make the bed",
        background: null,
      },
      {
        id: 2,
        title: "Do my homework",
        background: null,
      }
    ],
    token: sessionStorage.getItem("token") || null,
    user: null
  }
}

export default function storeReducer(store, action = {}) {
  switch (action.type) {
    case 'set_hello':
      return {
        ...store,
        message: action.payload
      };
      
    case 'add_task':
      const { id, color } = action.payload
      return {
        ...store,
        todos: store.todos.map((todo) => (todo.id === id ? { ...todo, background: color } : todo))
      };
      
    case 'login':
      sessionStorage.setItem("token", action.payload.token);
      return {
        ...store,
        token: action.payload.token,
        user: action.payload.user
      };
      
    case 'logout':
      sessionStorage.removeItem("token");
      return {
        ...store,
        token: null,
        user: null
      };
      
    case 'set_user':
      return {
        ...store,
        user: action.payload
      };
      
    default:
      throw Error('Unknown action.');
  }
}


export const apiActions = {
  
  
  signup: async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/api/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      return { success: response.ok, data };
    } catch (error) {
      console.error("Error en signup:", error);
      return { success: false, error: "Error de conexión" };
    }
  },


  login: async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      return { success: response.ok, data };
    } catch (error) {
      console.error("Error en login:", error);
      return { success: false, error: "Error de conexión" };
    }
  },


  validateToken: async (token) => {
    try {
      const response = await fetch(`${API_URL}/api/private`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      return { success: response.ok, data };
    } catch (error) {
      console.error("Error validando token:", error);
      return { success: false, error: "Error de conexión" };
    }
  }
};