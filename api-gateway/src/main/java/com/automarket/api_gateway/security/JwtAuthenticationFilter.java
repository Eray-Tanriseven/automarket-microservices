package com.automarket.api_gateway.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.LocalDateTime;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class JwtAuthenticationFilter extends OncePerRequestFilter {

	static final String EMAIL_HEADER = "X-User-Email";
	static final String ROLE_HEADER = "X-User-Role";

	private final JwtVerifier jwtVerifier;

	public JwtAuthenticationFilter(JwtVerifier jwtVerifier) {
		this.jwtVerifier = jwtVerifier;
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
			throws ServletException, IOException {
		MutableHeaderRequest wrapped = new MutableHeaderRequest(request);
		wrapped.removeHeader(EMAIL_HEADER);
		wrapped.removeHeader(ROLE_HEADER);

		if (isPublic(request)) {
			filterChain.doFilter(wrapped, response);
			return;
		}

		String header = request.getHeader("Authorization");
		if (header == null || !header.startsWith("Bearer ")) {
			writeUnauthorized(response, "Kimlik doğrulama gerekli");
			return;
		}

		try {
			Claims claims = jwtVerifier.parse(header.substring(7).trim());
			String email = claims.getSubject();
			String role = claims.get("role", String.class);
			if (email == null || email.isBlank() || role == null || role.isBlank()) {
				writeUnauthorized(response, "Geçersiz jeton");
				return;
			}
			wrapped.setHeader(EMAIL_HEADER, email);
			wrapped.setHeader(ROLE_HEADER, role);
			filterChain.doFilter(wrapped, response);
		}
		catch (JwtException | IllegalArgumentException exception) {
			writeUnauthorized(response, "Geçersiz veya süresi dolmuş jeton");
		}
	}

	private boolean isPublic(HttpServletRequest request) {
		String path = request.getRequestURI();
		String contextPath = request.getContextPath();
		if (contextPath != null && !contextPath.isEmpty() && path.startsWith(contextPath)) {
			path = path.substring(contextPath.length());
		}
		if (path.length() > 1 && path.endsWith("/")) {
			path = path.substring(0, path.length() - 1);
		}
		if ("/actuator/health".equals(path) || path.startsWith("/api/auth/")) {
			return true;
		}
		return HttpMethod.GET.matches(request.getMethod())
				&& ("/api/cars".equals(path) || path.matches("/api/cars/\\d+"));
	}

	private void writeUnauthorized(HttpServletResponse response, String message) throws IOException {
		response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
		response.setContentType("application/json");
		response.setCharacterEncoding("UTF-8");
		response.getWriter().write("{\"status\":401,\"error\":\"Unauthorized\",\"message\":\"" + message
				+ "\",\"timestamp\":\"" + LocalDateTime.now() + "\"}");
	}

}
