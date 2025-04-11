package backend.paf_newproject.model;

import lombok.Data;

/**
 * Represents a comment on a post.
 */
@Data
public class Comment {
    private String id; // Unique ID for the comment
    private String userId; // Email of the user who commented
    private String content; // Comment text
    private String createdAt; // Timestamp of the comment
}