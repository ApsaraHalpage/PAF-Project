package backend.paf_newproject.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

/**
 * Model class representing a skill-sharing post.
 */
@Data
@Document(collection = "posts")
public class Post {

    @Id
    private String id;
    private String userId; // Email of the user who created the post
    private String description;
    private String createdAt;
    private List<String> mediaUrls = new ArrayList<>();
    private List<Comment> comments = new ArrayList<>();
}