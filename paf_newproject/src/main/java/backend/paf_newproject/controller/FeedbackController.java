package backend.paf_newproject.controller;

import backend.paf_newproject.model.Feedback;
import backend.paf_newproject.model.ProgressAction;
import backend.paf_newproject.repository.FeedbackRepository;
import backend.paf_newproject.repository.ProgressActionRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * REST Controller for managing course feedback.
 */
@RestController
@RequestMapping("/api/feedback")
@RequiredArgsConstructor
public class FeedbackController {

    private static final Logger logger = LoggerFactory.getLogger(FeedbackController.class);
    private final FeedbackRepository feedbackRepository;
    private final ProgressActionRepository progressActionRepository;

    /**
     * Submits feedback for a course (student only).
     * @param feedback The feedback object with courseId, userId, rating, and comment.
     * @param role The role of the user (must be "student").
     * @return The saved feedback.
     */
    @PostMapping
    public ResponseEntity<Feedback> submitFeedback(
            @RequestBody Feedback feedback,
            @RequestHeader(value = "role", defaultValue = "") String role) {
        logger.info("Submitting feedback for course ID: {} by user ID: {} with role: {}",
                feedback.getCourseId(), feedback.getUserId(), role);
        if (!"student".equals(role)) {
            throw new IllegalStateException("Only students can submit feedback. Role header must be 'student'.");
        }

        if (feedback.getRating() < 1 || feedback.getRating() > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }

        feedback.setCreatedAt(LocalDateTime.now().toString());
        Feedback savedFeedback = feedbackRepository.save(feedback);
        logger.info("Feedback saved with ID: {}", savedFeedback.getId());

        // Record feedback action for progress
        if (!progressActionRepository.existsByStudentIdAndCourseIdAndActionType(
                feedback.getUserId(), feedback.getCourseId(), "feedback")) {
            ProgressAction action = new ProgressAction();
            action.setStudentId(feedback.getUserId());
            action.setCourseId(feedback.getCourseId());
            action.setActionType("feedback");
            action.setCreatedAt(LocalDateTime.now().toString());
            progressActionRepository.save(action);
            logger.info("Feedback action recorded for student: {} on course: {}",
                    feedback.getUserId(), feedback.getCourseId());
        }

        return ResponseEntity.status(201).body(savedFeedback); // 201 Created
    }

    /**
     * Updates feedback by ID (admin or feedback owner).
     * @param id The ID of the feedback to update.
     * @param updatedFeedback The updated feedback object with rating and comment.
     * @param role The role of the user (admin or student).
     * @param userId The ID of the user making the request.
     * @return The updated feedback.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Feedback> updateFeedback(
            @PathVariable String id,
            @RequestBody Feedback updatedFeedback,
            @RequestHeader(value = "role", defaultValue = "") String role,
            @RequestHeader(value = "userId", defaultValue = "") String userId) {
        logger.info("Updating feedback ID: {} by user ID: {} with role: {}", id, userId, role);
        if (!"admin".equals(role) && !"student".equals(role)) {
            throw new IllegalStateException("Only admins or students can update feedback.");
        }

        Feedback existingFeedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Feedback not found with ID: " + id));

        if (!"admin".equals(role) && !existingFeedback.getUserId().equals(userId)) {
            throw new IllegalStateException("Students can only update their own feedback.");
        }

        if (updatedFeedback.getRating() < 1 || updatedFeedback.getRating() > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }

        // Update only rating and comment
        existingFeedback.setRating(updatedFeedback.getRating());
        existingFeedback.setComment(updatedFeedback.getComment());
        existingFeedback.setUpdatedAt(LocalDateTime.now().toString());

        Feedback savedFeedback = feedbackRepository.save(existingFeedback);
        logger.info("Feedback updated with ID: {}", savedFeedback.getId());
        return ResponseEntity.ok(savedFeedback); // 200 OK
    }

    /**
     * Retrieves all feedback for a specific course.
     * @param courseId The ID of the course.
     * @return A list of feedback for the course.
     */
    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<Feedback>> getFeedbackByCourse(@PathVariable String courseId) {
        logger.info("Fetching feedback for course ID: {}", courseId);
        List<Feedback> feedbackList = feedbackRepository.findByCourseId(courseId);
        return ResponseEntity.ok(feedbackList); // 200 OK
    }

    /**
     * Retrieves all feedback across all courses (admin only).
     * @param role The role of the user (must be "admin").
     * @return A list of all feedback.
     */
    @GetMapping
    public ResponseEntity<List<Feedback>> getAllFeedback(
            @RequestHeader(value = "role", defaultValue = "") String role) {
        logger.info("Fetching all feedback by user with role: {}", role);
        if (!"admin".equals(role)) {
            throw new IllegalStateException("Only admins can view all feedback. Role header must be 'admin'.");
        }
        List<Feedback> feedbackList = feedbackRepository.findAll();
        return ResponseEntity.ok(feedbackList); // 200 OK
    }

    /**
     * Deletes feedback by ID (admin or feedback owner).
     * @param id The ID of the feedback to delete.
     * @param role The role of the user (admin or student).
     * @param userId The ID of the user making the request.
     * @return No content on successful deletion.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFeedback(
            @PathVariable String id,
            @RequestHeader(value = "role", defaultValue = "") String role,
            @RequestHeader(value = "userId", defaultValue = "") String userId) {
        logger.info("Deleting feedback ID: {} by user ID: {} with role: {}", id, userId, role);
        if (!"admin".equals(role) && !"student".equals(role)) {
            throw new IllegalStateException("Only admins or students can delete feedback.");
        }

        Feedback feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Feedback not found with ID: " + id));

        if (!"admin".equals(role) && !feedback.getUserId().equals(userId)) {
            throw new IllegalStateException("Students can only delete their own feedback.");
        }

        feedbackRepository.delete(feedback);
        logger.info("Feedback deleted with ID: {}", id);
        return ResponseEntity.noContent().build(); // 204 No Content
    }
}