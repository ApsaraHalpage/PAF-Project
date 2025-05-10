package backend.paf_newproject.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Represents feedback for a course, including rating and comment.
 */
@Data
@Document(collection = "feedback")
public class Feedback {
    @Id
    private String id;
    private String courseId; // ID of the course being reviewed
    private String userId;  // ID of the user submitting feedback
    private int rating;     // Rating (1-5)
    private String comment; // Optional comment
    private String createdAt; // Timestamp of feedback creation
    private String updatedAt; // Timestamp of last update
}