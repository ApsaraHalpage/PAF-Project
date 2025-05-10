package backend.paf_newproject.controller;

import backend.paf_newproject.model.Progress;
import backend.paf_newproject.model.ProgressAction;
import backend.paf_newproject.repository.ProgressActionRepository;
import backend.paf_newproject.repository.ProgressRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * RESTful controller for managing student progress via auto-tracking.
 */
@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
public class ProgressController {

    private static final Logger logger = LoggerFactory.getLogger(ProgressController.class);
    private final ProgressRepository progressRepository;
    private final ProgressActionRepository progressActionRepository;

    /**
     * Records a student action (e.g., PDF view, video view, feedback) and updates progress.
     */
    @PostMapping("/action")
    public ResponseEntity<Progress> recordAction(
            @RequestBody ProgressAction action,
            @RequestHeader("userId") String userId,
            @RequestHeader("role") String role) {
        logger.info("Recording action: {} for student: {} on course: {}",
                action.getActionType(), userId, action.getCourseId());
        if (!"student".equals(role)) {
            throw new IllegalStateException("Only students can record progress actions");
        }
        if (!List.of("pdf_view", "video_view", "feedback").contains(action.getActionType())) {
            throw new IllegalArgumentException("Invalid action type: " + action.getActionType());
        }

        // Check if action already recorded
        if (progressActionRepository.existsByStudentIdAndCourseIdAndActionType(
                userId, action.getCourseId(), action.getActionType())) {
            logger.info("Action {} already recorded for student: {} on course: {}",
                    action.getActionType(), userId, action.getCourseId());
            return getOrCreateProgress(userId, action.getCourseId());
        }

        // Save action
        action.setStudentId(userId);
        action.setCreatedAt(LocalDateTime.now().toString());
        progressActionRepository.save(action);
        logger.info("Action saved: {} for student: {} on course: {}",
                action.getActionType(), userId, action.getCourseId());

        // Update or create progress
        return getOrCreateProgress(userId, action.getCourseId());
    }

    /**
     * Retrieves all progress entries for a student.
     */
    @GetMapping
    public ResponseEntity<List<Progress>> getProgressByStudent(
            @RequestHeader("userId") String userId,
            @RequestHeader("role") String role) {
        logger.info("Fetching progress for student: {}", userId);
        if (!"student".equals(role)) {
            throw new IllegalStateException("Only students can view progress");
        }

        List<Progress> progressList = progressRepository.findByStudentId(userId);
        return ResponseEntity.ok(progressList); // 200 OK
    }

    /**
     * Updates a progress entry by ID (student only, must own the progress).
     */
    @PutMapping("/{id}")
    public ResponseEntity<Progress> updateProgress(
            @PathVariable String id,
            @RequestBody Progress updatedProgress,
            @RequestHeader("userId") String userId,
            @RequestHeader("role") String role) {
        logger.info("Updating progress ID: {} for student: {}", id, userId);
        if (!"student".equals(role)) {
            throw new IllegalStateException("Only students can update progress");
        }

        Progress existingProgress = progressRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Progress not found with ID: " + id));

        if (!existingProgress.getStudentId().equals(userId)) {
            throw new IllegalStateException("Students can only update their own progress");
        }

        if (updatedProgress.getCompletionPercentage() < 0 || updatedProgress.getCompletionPercentage() > 100) {
            throw new IllegalArgumentException("Completion percentage must be between 0 and 100");
        }

        existingProgress.setCompletionPercentage(updatedProgress.getCompletionPercentage());
        existingProgress.setUpdatedAt(LocalDateTime.now().toString());
        Progress savedProgress = progressRepository.save(existingProgress);
        logger.info("Progress updated: {}% for student: {} on course: {}",
                savedProgress.getCompletionPercentage(), userId, savedProgress.getCourseId());
        return ResponseEntity.ok(savedProgress); // 200 OK
    }

    /**
     * Deletes a progress entry by ID (student only, must own the progress).
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProgress(
            @PathVariable String id,
            @RequestHeader("userId") String userId,
            @RequestHeader("role") String role) {
        logger.info("Deleting progress ID: {} for student: {}", id, userId);
        if (!"student".equals(role)) {
            throw new IllegalStateException("Only students can delete progress");
        }

        Progress progress = progressRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Progress not found with ID: " + id));

        if (!progress.getStudentId().equals(userId)) {
            throw new IllegalStateException("Students can only delete their own progress");
        }

        progressRepository.delete(progress);
        logger.info("Progress deleted: ID {} for student: {}", id, userId);
        return ResponseEntity.noContent().build(); // 204 No Content
    }

    /**
     * Helper method to get or create progress, calculating completion percentage.
     */
    private ResponseEntity<Progress> getOrCreateProgress(String studentId, String courseId) {
        Progress progress = progressRepository.findByStudentIdAndCourseId(studentId, courseId);
        if (progress == null) {
            progress = new Progress();
            progress.setStudentId(studentId);
            progress.setCourseId(courseId);
        }

        // Calculate completion percentage based on actions
        List<ProgressAction> actions = progressActionRepository.findByStudentIdAndCourseId(studentId, courseId);
        int percentage = 0;
        if (actions.stream().anyMatch(a -> a.getActionType().equals("pdf_view"))) {
            percentage += 30; // PDF view: 30%
        }
        if (actions.stream().anyMatch(a -> a.getActionType().equals("video_view"))) {
            percentage += 50; // Video view: 50%
        }
        if (actions.stream().anyMatch(a -> a.getActionType().equals("feedback"))) {
            percentage += 20; // Feedback: 20%
        }

        progress.setCompletionPercentage(percentage);
        progress.setUpdatedAt(LocalDateTime.now().toString());
        Progress savedProgress = progressRepository.save(progress);
        logger.info("Progress updated: {}% for student: {} on course: {}",
                percentage, studentId, courseId);
        return ResponseEntity.ok(savedProgress); // 200 OK or 201 Created handled by caller
    }
}