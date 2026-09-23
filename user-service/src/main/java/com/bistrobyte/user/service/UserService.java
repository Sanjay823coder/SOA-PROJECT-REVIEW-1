package com.bistrobyte.user.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.bistrobyte.user.dto.UserResponse;
import com.bistrobyte.user.entity.Role;
import com.bistrobyte.user.entity.User;
import com.bistrobyte.user.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Get a single user by ID
    public UserResponse getUserById(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException(
                        "User not found with id: " + id
                    )
                );

        return convertToUserResponse(user);
    }

    // Get all users
    public List<UserResponse> getAllUsers() {

        List<User> users = userRepository.findAll();

        return users.stream()
                .map(this::convertToUserResponse)
                .collect(Collectors.toList());
    }

    // Update user role
    public UserResponse updateUserRole(Long id, String roleName) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException(
                        "User not found with id: " + id
                    )
                );

        Role role;

        try {
            role = Role.valueOf(roleName.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new RuntimeException(
                    "Invalid role: " + roleName
            );
        }

        user.setRole(role);

        User updatedUser = userRepository.save(user);

        return convertToUserResponse(updatedUser);
    }

    // Convert User entity to UserResponse DTO
    private UserResponse convertToUserResponse(User user) {

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.isActive(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}