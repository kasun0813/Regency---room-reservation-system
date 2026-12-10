package com.project001.Regency.exception;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handle(RuntimeException e) {
        String message = e.getMessage() == null ? "Something went wrong" : e.getMessage();
        return ResponseEntity.badRequest().body(Map.of("message", message));
    }
}
