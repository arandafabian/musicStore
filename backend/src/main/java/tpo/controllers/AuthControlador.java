package tpo.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;
import tpo.dto.request.LoginRequest;
import tpo.dto.request.RegistroRequest;
import tpo.dto.response.AuthResponse;
import tpo.services.interfaces.IAuthServicio;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthControlador {

    private final IAuthServicio authServicio;
    private final AuthenticationManager authManager;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest r) {
        authManager.authenticate(new UsernamePasswordAuthenticationToken(r.email(), r.contrasena()));
        return ResponseEntity.ok(authServicio.login(r));
    }

    @PostMapping("/registrar")
    public ResponseEntity<AuthResponse> registro(@RequestBody RegistroRequest r) {
        return ResponseEntity.ok(authServicio.registrar(r));
    }
}
