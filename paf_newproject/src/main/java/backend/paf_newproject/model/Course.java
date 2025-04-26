package backend.paf_newproject.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Represents a course with a title, description, PDF, and video.
 */
@Data
@Document(collection = "courses")
public class Course {
    @Id
    private String id;
    private String title;
    private String description;
    private String pdfUrl;  // Path to the PDF file
    private String videoUrl; // Path to the video file
    private String createdAt; // Timestamp of creation
}