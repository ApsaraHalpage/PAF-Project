package backend.paf_newproject.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Represents a student's progress in a course, auto-calculated based on actions.
 */
@Data
@Document(collection = "progress")
public class Progress {
    @Id
    private String id;
    private String studentId; // Email of the student
    private String courseId;  // ID of the course
    private int completionPercentage; // 0-100, auto-calculated
    private String updatedAt; // Timestamp of last update
}