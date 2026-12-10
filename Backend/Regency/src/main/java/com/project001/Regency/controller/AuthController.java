package com.project001.Regency.controller;

import com.project001.Regency.dto.AuthRequest;
import com.project001.Regency.dto.AuthResponse;
import com.project001.Regency.dto.RegisterRequest;
import com.project001.Regency.model.User;
import com.project001.Regency.security.JWTUtil;
import com.project001.Regency.service.UserServiceImpl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class AuthController {

    private final UserServiceImpl userService;
    private final JWTUtil jwtUtil;

    public AuthController(UserServiceImpl userService, JWTUtil jwtUtil) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public User register(@RequestBody RegisterRequest request) {
        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        user.setRole("USER");
        return userService.register(user);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        Optional<User> existingUser = userService.login(request.getEmail(), request.getPassword());
        if (existingUser.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid email or password"));
        }
        User loggedUser = existingUser.get();
        if (loggedUser.isBlocked()) {
            return ResponseEntity.status(403).body(Map.of("message", "Your account has been blocked. Contact admin."));
        }
        String token = jwtUtil.generateToken(loggedUser.getEmail(), loggedUser.getRole());
        AuthResponse response = new AuthResponse(
                loggedUser.getId(),
                token,
                loggedUser.getEmail(),
                loggedUser.getRole(),
                loggedUser.getFirstName(),
                loggedUser.getLastName()
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public User me(Authentication authentication) {
        return userService.getUserByEmail(authentication.getName());
    }

    @PutMapping("/me")
    public User updateMe(@RequestBody User user, Authentication authentication) {
        return userService.updateProfile(authentication.getName(), user);
    }

    @PostMapping
    public User createUser(@RequestBody User user) {
        if (user.getRole() == null || user.getRole().isBlank()) {
            user.setRole("USER");
        }
        if (user.getPassword() == null || user.getPassword().isBlank()) {
            user.setPassword("guest123");
        }
        return userService.register(user);
    }

    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("/{id}")
    public User getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    @PutMapping("/{id}/block")
    public User blockUser(@PathVariable Long id) {
        return userService.blockUser(id);
    }

    @PutMapping("/{id}/unblock")
    public User unblockUser(@PathVariable Long id) {
        return userService.unblockUser(id);
    }

    @PutMapping("/{id}")
    public User updateUser(@PathVariable Long id, @RequestBody User updatedUser) {
        return userService.updateUser(id, updatedUser);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id, Authentication authentication) {
        User me = userService.getUserByEmail(authentication.getName());
        if (me.getId().equals(id)) {
            throw new RuntimeException("You cannot delete your own account");
        }
        userService.deleteUser(id);
    }
}
