import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService, usuarioService } from '../../services';
import { decodeJwt } from '../../utils/jwt';


const initialState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  isAuthenticated: false,
};

export const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = authService.getToken();
      if (!token) return null;

      const payload = decodeJwt(token);
      const expMs = (payload.exp ?? 0) * 1000;

      if (Date.now() >= expMs) {
        authService.logout();
        return null;
      }

      // Cargar perfil completo
      const perfil = await usuarioService.getPerfil();
      const rol = payload.role || null;

      return {
        id: perfil.id ?? null,
        email: perfil.email ?? payload.sub,
        nombre: perfil.nombre ?? null,
        apellido: perfil.apellido ?? null,
        rol,
        roles: rol ? [rol] : [],
        token,
      };
    } catch (error) {
      authService.logout();
      return rejectWithValue(error.message);
    }
  }
);

export const signUp = createAsyncThunk(
  'auth/signUp',
  async ({ nombre, apellido, email, password }, { rejectWithValue }) => {
    try {
      const data = await authService.register(nombre, apellido, email, password);
      const token = data.token;

      if (token) {
        // Cargar perfil completo después del registro
        const perfil = await usuarioService.getPerfil();
        const payload = decodeJwt(token);
        const rol = payload.role || null;

        return {
          id: perfil.id ?? data.id ?? null,
          email: perfil.email ?? data.email ?? payload.sub ?? email,
          nombre: perfil.nombre ?? nombre,
          apellido: perfil.apellido ?? apellido,
          rol,
          roles: rol ? [rol] : [],
          token,
        };
      }

      return rejectWithValue('No se recibió token');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const signIn = createAsyncThunk(
  'auth/signIn',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const data = await authService.login(email, password);
      const token = data.token;

      if (token) {
        // Cargar perfil completo después del login
        const perfil = await usuarioService.getPerfil();
        const payload = decodeJwt(token);
        const rol = payload.role || null;

        return {
          id: perfil.id ?? data.id ?? null,
          email: perfil.email ?? data.email ?? payload.sub ?? email,
          nombre: perfil.nombre ?? null,
          apellido: perfil.apellido ?? null,
          rol,
          roles: rol ? [rol] : [],
          token,
        };
      }

      return rejectWithValue('No se recibió token');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const signOut = createAsyncThunk(
  'auth/signOut',
  async (_, { rejectWithValue }) => {
    try {
      authService.logout();
      return null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const refreshUser = createAsyncThunk(
  'auth/refreshUser',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = authService.getToken();
      if (!token) return rejectWithValue('No token found');

      const perfil = await usuarioService.getPerfil();
      const payload = decodeJwt(token);
      const rol = payload.role || null;

      return {
        id: perfil.id ?? null,
        email: perfil.email ?? payload.sub,
        nombre: perfil.nombre ?? null,
        apellido: perfil.apellido ?? null,
        rol,
        roles: rol ? [rol] : [],
        token,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Slice de autenticación
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Check Auth
    builder
      .addCase(checkAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.user = action.payload;
          state.token = action.payload.token;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = action.payload;
      });

    // Sign Up
    builder
      .addCase(signUp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(signUp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Sign In
    builder
      .addCase(signIn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Sign Out
    builder
      .addCase(signOut.pending, (state) => {
        state.loading = true;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(signOut.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Refresh User
    builder
      .addCase(refreshUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;