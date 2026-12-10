package com.project001.Regency.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/upload")
public class UploadController {

    @PostMapping
    public Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new RuntimeException("Please choose an image");
        }
        String original = file.getOriginalFilename() == null ? "image.jpg" : file.getOriginalFilename();
        String extension = original.contains(".") ? original.substring(original.lastIndexOf(".")) : ".jpg";
        String name = UUID.randomUUID() + extension.toLowerCase();
        Path folder = Paths.get("uploads");
        Files.createDirectories(folder);
        Files.copy(file.getInputStream(), folder.resolve(name));
        return Map.of("url", "http://localhost:8081/uploads/" + name);
    }
}
