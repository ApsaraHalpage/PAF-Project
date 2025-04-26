package backend.paf_newproject.controller;

import backend.paf_newproject.model.Course;
import backend.paf_newproject.repository.CourseRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;

/**
 * REST Controller for managing courses (admin only).
 */
@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseController {

    private static final Logger logger = LoggerFactory.getLogger(CourseController.class);
    private final CourseRepository courseRepository;

    // Directory to store uploaded files
    private static final String UPLOAD_DIR = "Uploads/";

    /**
     * Helper method to handle file uploads and return the file path.
     * @param file The file to upload (PDF or video).
     * @param type The type of file ("pdf" or "video").
     * @return The relative URL path of the uploaded file.
     * @throws IOException If the file upload fails.
     * @throws IllegalArgumentException If the file type or size is invalid.
     */
    private String handleFileUpload(MultipartFile file, String type) throws IOException {
        if (file != null && !file.isEmpty()) {
            String contentType = file.getContentType();
            long fileSize = file.getSize();
            logger.info("Uploading file: {} with content type: {}, size: {} bytes",
                    file.getOriginalFilename(), contentType, fileSize);

            // Validate file type
            if ("pdf".equals(type)) {
                if (!"application/pdf".equals(contentType)) {
                    throw new IllegalArgumentException("Invalid file type: PDF required");
                }
            } else if ("video".equals(type)) {
                if (contentType == null || !contentType.startsWith("video/")) {
                    throw new IllegalArgumentException("Invalid file type: Video required (e.g., mp4, avi)");
                }
            } else {
                throw new IllegalArgumentException("Unsupported file type: " + type);
            }

            // Validate file size (e.g., 100MB limit)
            if (fileSize > 100 * 1024 * 1024) {
                throw new IllegalArgumentException("File too large: Maximum size is 100MB");
            }

            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path filePath = Paths.get(UPLOAD_DIR + fileName);
            File uploadDir = new File(UPLOAD_DIR);
            if (!uploadDir.exists()) {
                logger.info("Creating upload directory: {}", UPLOAD_DIR);
                if (!uploadDir.mkdirs()) {
                    throw new IOException("Failed to create upload directory: " + UPLOAD_DIR);
                }
            }

            try {
                logger.info("Saving file to: {}", filePath);
                Files.write(filePath, file.getBytes());
            } catch (IOException e) {
                logger.error("Failed to save file: {} - {}", fileName, e.getMessage());
                throw new IOException("Failed to save file: " + e.getMessage());
            }

            String fileUrl = "/Uploads/" + fileName;
            logger.info("Generated URL: {}", fileUrl);
            return fileUrl;
        }
        return null;
    }

    /**
     * Creates a new course with a title, description, PDF, and video (admin only).
     * @param title The title of the course.
     * @param description The description of the course.
     * @param pdf The PDF file (optional).
     * @param video The video file (optional).
     * @param role The role of the user (must be "admin").
     * @return The created course.
     * @throws IOException If file upload fails.
     * @throws IllegalStateException If the user is not an admin.
     */
    @PostMapping
    public ResponseEntity<Course> createCourse(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam(value = "pdf", required = false) MultipartFile pdf,
            @RequestParam(value = "video", required = false) MultipartFile video,
            @RequestHeader(value = "role", defaultValue = "") String role) throws IOException {
        logger.info("Creating course with title: {} by user with role: {}", title, role);
        if (!"admin".equals(role)) {
            throw new IllegalStateException("Only admins can create courses. Role header must be 'admin'.");
        }

        Course course = new Course();
        course.setTitle(title);
        course.setDescription(description);
        course.setCreatedAt(LocalDateTime.now().toString());

        // Handle PDF and video uploads
        try {
            String pdfUrl = handleFileUpload(pdf, "pdf");
            if (pdfUrl != null) {
                course.setPdfUrl(pdfUrl);
            }

            String videoUrl = handleFileUpload(video, "video");
            if (videoUrl != null) {
                course.setVideoUrl(videoUrl);
            }
        } catch (IOException | IllegalArgumentException e) {
            logger.error("Error during file upload: {}", e.getMessage());
            throw e;
        }

        Course savedCourse = courseRepository.save(course);
        logger.info("Course saved with ID: {}", savedCourse.getId());
        return ResponseEntity.status(201).body(savedCourse); // 201 Created
    }

    /**
     * Retrieves all courses.
     * @return A list of all courses.
     */
    @GetMapping
    public ResponseEntity<List<Course>> getAllCourses() {
        logger.info("Fetching all courses");
        List<Course> courses = courseRepository.findAll();
        return ResponseEntity.ok(courses); // 200 OK
    }

    /**
     * Updates an existing course (admin only).
     * @param id The ID of the course to update.
     * @param title The updated title.
     * @param description The updated description.
     * @param pdf The updated PDF file (optional).
     * @param video The updated video file (optional).
     * @param role The role of the user (must be "admin").
     * @return The updated course.
     * @throws IOException If file upload fails.
     * @throws IllegalStateException If the user is not an admin.
     * @throws IllegalArgumentException If the course is not found.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Course> updateCourse(
            @PathVariable String id,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam(value = "pdf", required = false) MultipartFile pdf,
            @RequestParam(value = "video", required = false) MultipartFile video,
            @RequestHeader(value = "role", defaultValue = "") String role) throws IOException {
        logger.info("Updating course ID: {} by user with role: {}", id, role);
        if (!"admin".equals(role)) {
            throw new IllegalStateException("Only admins can update courses. Role header must be 'admin'.");
        }

        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Course not found with ID: " + id));

        course.setTitle(title);
        course.setDescription(description);

        // Handle PDF and video uploads
        try {
            String pdfUrl = handleFileUpload(pdf, "pdf");
            if (pdfUrl != null) {
                course.setPdfUrl(pdfUrl);
            }

            String videoUrl = handleFileUpload(video, "video");
            if (videoUrl != null) {
                course.setVideoUrl(videoUrl);
            }
        } catch (IOException | IllegalArgumentException e) {
            logger.error("Error during file upload: {}", e.getMessage());
            throw e;
        }

        Course updatedCourse = courseRepository.save(course);
        logger.info("Course updated with ID: {}", updatedCourse.getId());
        return ResponseEntity.ok(updatedCourse); // 200 OK
    }

    /**
     * Deletes a course (admin only).
     * @param id The ID of the course to delete.
     * @param role The role of the user (must be "admin").
     * @return No content on successful deletion.
     * @throws IllegalStateException If the user is not an admin.
     * @throws IllegalArgumentException If the course is not found.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCourse(
            @PathVariable String id,
            @RequestHeader(value = "role", defaultValue = "") String role) {
        logger.info("Deleting course ID: {} by user with role: {}", id, role);
        if (!"admin".equals(role)) {
            throw new IllegalStateException("Only admins can delete courses. Role header must be 'admin'.");
        }

        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Course not found with ID: " + id));

        courseRepository.delete(course);
        logger.info("Course deleted with ID: {}", id);
        return ResponseEntity.noContent().build(); // 204 No Content
    }
}