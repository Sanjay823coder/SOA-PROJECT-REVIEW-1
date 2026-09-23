package com.bistrobyte.user.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.bistrobyte.user.dto.LoginRequest;
import com.bistrobyte.user.dto.LoginResponse;
import com.bistrobyte.user.dto.RegisterRequest;
import com.bistrobyte.user.dto.UserResponse;
import com.bistrobyte.user.entity.Role;
import com.bistrobyte.user.entity.User;
import com.bistrobyte.user.exception.EmailAlreadyExistsException;
import com.bistrobyte.user.exception.InvalidCredentialsException;
import com.bistrobyte.user.repository.UserRepository;
import com.bistrobyte.user.security.JwtService;

@Service
public class AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public UserResponse register(RegisterRequest request) {

        // 1. Check whether email already exists
        if (userRepository.existsByEmail(request.getEmail())) {

            throw new EmailAlreadyExistsException(
                    "An account with this email already exists"
            );
        }

        // 2. Create User entity
        User user = new User();

        user.setName(request.getName());

        user.setEmail(request.getEmail());

        // 3. Encrypt the password
        user.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        user.setPhone(request.getPhone());

        // 4. Normal registration always creates CUSTOMER
        user.setRole(Role.CUSTOMER);

        // 5. Activate the account
        user.setActive(true);

        // 6. Save user to PostgreSQL
        User savedUser = userRepository.save(user);

        // 7. Return safe user information
        return new UserResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getPhone(),
                savedUser.getRole().name(),
                savedUser.isActive(),
                savedUser.getCreatedAt(),
                savedUser.getUpdatedAt()
        );
    }

    public LoginResponse login(LoginRequest request) {

        // 1. Find user by email
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new InvalidCredentialsException(
                                "Invalid email or password"
                        )
                );

        // 2. Check whether account is active
        if (!user.isActive()) {
            throw new InvalidCredentialsException(
                    "Your account is inactive"
            );
        }

        // 3. Check password
        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new InvalidCredentialsException(
                    "Invalid email or password"
            );
        }

        // 4. Generate JWT token
        String token = jwtService.generateToken(user);

        // 5. Return login response
        return new LoginResponse(
                token,
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name()
        );
    }
}