package backend.paf_newproject.controller;

import backend.paf_newproject.model.Progress;
import backend.paf_newproject.repository.ProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * RESTful controller for managing student progress.
 */
@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
public class ProgressController {

    private final ProgressRepository progressRepository;

    /**
     * Creates or updates a progress entry for a student.
     */
    @PostMapping
    public ResponseEntity<Progress> createOrUpdateProgress(
            @RequestBody Progress progress,
            @RequestHeader("userId") String userId,
            @RequestHeader("role") String role) {
        if (!"student".equals(role)) {
            throw new IllegalStateException("Only students can manage progress");
        }

        // Check if progress already exists for this student and course
        Progress existingProgress = progressRepository.findByStudentIdAndCourseId(userId, progress.getCourseId());
        if (existingProgress != null) {
            existingProgress.setCompletionPercentage(progress.getCompletionPercentage());
            existingProgress.setNotes(progress.getNotes());
            existingProgress.setUpdatedAt(LocalDateTime.now().toString());
            Progress updatedProgress = progressRepository.save(existingProgress);
            return ResponseEntity.ok(updatedProgress); // 200 OK
        }

        progress.setStudentId(userId);
        progress.setUpdatedAt(LocalDateTime.now().toString());
        Progress savedProgress = progressRepository.save(progress);
        return ResponseEntity.status(201).body(savedProgress); // 201 Created
    }

    /**
     * Retrieves all progress entries for a student.
     */
    @GetMapping
    public ResponseEntity<List<Progress>> getProgressByStudent(
            @RequestHeader("userId") String userId,
            @RequestHeader("role") String role) {
        if (!"student".equals(role)) {
            throw new IllegalStateException("Only students can view progress");
        }

        List<Progress> progressList = progressRepository.findByStudentId(userId);
        return ResponseEntity.ok(progressList); // 200 OK
    }

    /**
     * Updates a progress entry.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Progress> updateProgress(
            @PathVariable String id,
            @RequestBody Progress progress,
            @RequestHeader("userId") String userId,
            @RequestHeader("role") String role) {
        if (!"student".equals(role)) {
            throw new IllegalStateException("Only students can update progress");
        }

        Progress existingProgress = progressRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Progress not found"));

        if (!existingProgress.getStudentId().equals(userId)) {
            throw new IllegalStateException("You can only update your own progress");
        }

        existingProgress.setCompletionPercentage(progress.getCompletionPercentage());
        existingProgress.setNotes(progress.getNotes());
        existingProgress.setUpdatedAt(LocalDateTime.now().toString());
        Progress updatedProgress = progressRepository.save(existingProgress);
        return ResponseEntity.ok(updatedProgress); // 200 OK
    }

    /**
     * Deletes a progress entry.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProgress(
            @PathVariable String id,
            @RequestHeader("userId") String userId,
            @RequestHeader("role") String role) {
        if (!"student".equals(role)) {
            throw new IllegalStateException("Only students can delete progress");
        }

        Progress progress = progressRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Progress not found"));

        if (!progress.getStudentId().equals(userId)) {
            throw new IllegalStateException("You can only delete your own progress");
        }

        progressRepository.delete(progress);
        return ResponseEntity.noContent().build(); // 204 No Content
    }
}