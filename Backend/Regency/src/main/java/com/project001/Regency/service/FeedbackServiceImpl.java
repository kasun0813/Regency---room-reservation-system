package com.project001.Regency.service;

import com.project001.Regency.model.Feedback;
import com.project001.Regency.repository.FeedbackRepo;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FeedbackServiceImpl {

    private final FeedbackRepo feedbackRepo;

    public FeedbackServiceImpl(FeedbackRepo feedbackRepo) {
        this.feedbackRepo = feedbackRepo;
    }

    public Feedback saveFeedback(Feedback feedback) {
        if (feedback.getMessage() == null || feedback.getMessage().isBlank()) {
            throw new RuntimeException("Message cannot be empty");
        }
        feedback.setCreatedAt(LocalDateTime.now());
        return feedbackRepo.save(feedback);
    }

    public List<Feedback> getAllFeedbacks() {
        return feedbackRepo.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    public void deleteFeedback(Long id) {
        feedbackRepo.deleteById(id);
    }
}
