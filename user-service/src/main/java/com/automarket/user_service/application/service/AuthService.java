package com.automarket.user_service.application.service;

import com.automarket.user_service.application.dto.AuthResponse;
import com.automarket.user_service.application.dto.LoginRequest;
import com.automarket.user_service.application.dto.RegisterRequest;
import com.automarket.user_service.domain.exception.EmailAlreadyExistsException;
import com.automarket.user_service.domain.exception.InvalidCredentialsException;
import com.automarket.user_service.domain.model.Role;
import com.automarket.user_service.domain.model.User;
import com.automarket.user_service.infrastructure.persistence.UserRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final AuthenticationManager authenticationManager;
	private final JwtService jwtService;

	public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
			@Lazy AuthenticationManager authenticationManager, JwtService jwtService) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.authenticationManager = authenticationManager;
		this.jwtService = jwtService;
	}

	@Transactional
	public AuthResponse register(RegisterRequest request) {
		String email = normalizeEmail(request.email());
		if (userRepository.existsByEmail(email)) {
			throw new EmailAlreadyExistsException(email);
		}
		User user = new User(
				request.fullName().trim(),
				email,
				passwordEncoder.encode(request.password()),
				Role.USER);
		return toResponse(userRepository.save(user));
	}

	@Transactional(readOnly = true)
	public AuthResponse login(LoginRequest request) {
		String email = normalizeEmail(request.email());
		try {
			authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, request.password()));
		}
		catch (AuthenticationException exception) {
			throw new InvalidCredentialsException();
		}
		User user = userRepository.findByEmail(email).orElseThrow(InvalidCredentialsException::new);
		return toResponse(user);
	}

	private AuthResponse toResponse(User user) {
		return new AuthResponse(jwtService.generateToken(user), user.getEmail(), user.getFullName(), user.getRole());
	}

	private String normalizeEmail(String email) {
		return email.trim().toLowerCase(Locale.ROOT);
	}

}
