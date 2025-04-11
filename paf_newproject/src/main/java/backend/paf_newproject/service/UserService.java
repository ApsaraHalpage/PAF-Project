package backend.paf_newproject.service;

import backend.paf_newproject.dto.request.LoginRequest;
import backend.paf_newproject.dto.request.UserRequest;
import backend.paf_newproject.dto.request.UserUpdateRequest;
import backend.paf_newproject.dto.response.LoginResponse;
import backend.paf_newproject.dto.response.UserResponse;

import java.util.List;

public interface UserService {

    UserResponse registerUser(UserRequest userRequest);
    LoginResponse loginUser(LoginRequest loginRequest);
    List<UserResponse> getAllUsers();
    UserResponse updateUser(String id, UserUpdateRequest userUpdateRequest);
    void deleteUser(String id);
}