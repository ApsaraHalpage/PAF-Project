package backend.paf_newproject.service.impl;

import backend.paf_newproject.dto.request.LoginRequest;
import backend.paf_newproject.dto.request.UserRequest;
import backend.paf_newproject.dto.request.UserUpdateRequest;
import backend.paf_newproject.dto.response.LoginResponse;
import backend.paf_newproject.dto.response.UserResponse;
import backend.paf_newproject.exception.ResourceNotFoundException;
import backend.paf_newproject.model.User;
import backend.paf_newproject.repository.UserRepository;
import backend.paf_newproject.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    public UserResponse registerUser(UserRequest userRequest) {
        // Check if email already exists
        if (userRepository.existsByEmail(userRequest.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        // Create new user
        User user = new User();
        user.setUsername(userRequest.getUsername());
        user.setEmail(userRequest.getEmail());
        user.setPassword(userRequest.getPassword()); // Store password in plain text (not secure)
        user.setPassword(userRequest.getPassword()); // In production, hash the password
        user.setRole(userRequest.getRole()); // Set the role

        // Save user to MongoDB
        user = userRepository.save(user);

        // Map to response
        UserResponse userResponse = new UserResponse();
        userResponse.setId(user.getId());
        userResponse.setUsername(user.getUsername());
        userResponse.setEmail(user.getEmail());
        return userResponse;
    }

    @Override
    public LoginResponse loginUser(LoginRequest loginRequest) {
        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + loginRequest.getEmail()));
        if (!loginRequest.getPassword().equals(user.getPassword())) {
            throw new IllegalArgumentException("Invalid password");
        }
        if (!loginRequest.getRole().equals(user.getRole())) {
            throw new IllegalArgumentException("Invalid role");
        }
        LoginResponse loginResponse = new LoginResponse();
        loginResponse.setMessage("Login successful");
        loginResponse.setUsername(user.getUsername());
        loginResponse.setEmail(user.getEmail());
        loginResponse.setRole(user.getRole());
        return loginResponse;
    }

    @Override
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(user -> {
            UserResponse userResponse = new UserResponse();
            userResponse.setId(user.getId());
            userResponse.setUsername(user.getUsername());
            userResponse.setEmail(user.getEmail());
            userResponse.setRole(user.getRole());
            return userResponse;
        }).collect(Collectors.toList());
    }

    @Override
    public UserResponse updateUser(String id, UserUpdateRequest userUpdateRequest) {
        // Find user by ID
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        // Check if the new email is already taken by another user
        if (!user.getEmail().equals(userUpdateRequest.getEmail()) && userRepository.existsByEmail(userUpdateRequest.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        // Update user details
        user.setUsername(userUpdateRequest.getUsername());
        user.setEmail(userUpdateRequest.getEmail());
        user.setRole(userUpdateRequest.getRole()); // Update role

        // Save updated user
        user = userRepository.save(user);

        // Map to response
        UserResponse userResponse = new UserResponse();
        userResponse.setId(user.getId());
        userResponse.setUsername(user.getUsername());
        userResponse.setEmail(user.getEmail());
        return userResponse;
    }

    @Override
    public void deleteUser(String id) {
        // Check if user exists
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User not found with id: " + id);
        }
        userRepository.deleteById(id);
    }
}