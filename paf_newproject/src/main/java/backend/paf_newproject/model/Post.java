package backend.paf_newproject.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

/**
 * Represents a skill-sharing post.
 */
@Data
@Document(collection = "posts")
public class Post {
    @Id
    private String id;
    private String userId; // Links to the user who created the post (email for simplicity)
    private String description;
    private List<String> mediaUrls; // Up to 3 URLs for photos or videos
    private String createdAt;
    private List<Comment> comments = new ArrayList<>(); // List of comments on the post
}