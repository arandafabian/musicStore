package tpo.services.interfaces;


import tpo.dto.request.LoginRequest;
import tpo.dto.request.RegistroRequest;
import tpo.dto.response.AuthResponse;
import tpo.dto.response.UsuarioResponse;

public interface IAuthServicio {
    UsuarioResponse registrar(RegistroRequest request);
    AuthResponse login(LoginRequest request);
}