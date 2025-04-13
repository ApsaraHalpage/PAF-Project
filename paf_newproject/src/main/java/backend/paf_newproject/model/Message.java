package backend.paf_newproject.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Represents a message sent by a student to the admin.
 */
@Data
@Document(collection = "messages")
public class Message {
    @Id
    private String id;
    private String senderId; // Email of the student sending the message
    private String content; // Message content
    private String createdAt; // Timestamp of the message
}