package backend.paf_newproject.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Represents a specific action taken by a student for a course (e.g., PDF view, video view).
 */
@Data
@Document(collection = "progress_actions")
public class ProgressAction {
    @Id
    private String id;
    private String studentId; // Email of the student
    private String courseId; // ID of the course
    private String actionType; // "pdf_view", "video_view", "feedback"
    private String createdAt; // Timestamp of action
}