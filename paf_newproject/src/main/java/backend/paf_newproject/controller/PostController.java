package backend.paf_newproject.controller;

import backend.paf_newproject.model.Comment;
import backend.paf_newproject.model.Post;
import backend.paf_newproject.repository.PostRepository;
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
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * RESTful controller for managing skill-sharing posts.
 */
@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private static final Logger logger = LoggerFactory.getLogger(PostController.class);
    private final PostRepository postRepository;
    private static final String UPLOAD_DIR = "Uploads/"; // Directory to store uploaded files

    /**
     * Creates a new skill-sharing post with media files.
     * @param description The post description.
     * @param userId The ID (email) of the user creating the post.
     * @param files The media files (up to 3).
     * @return ResponseEntity with the created post and HTTP 201 status.
     */
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<Post> createPost(
            @RequestParam("description") String description,
            @RequestHeader("userId") String userId,
            @RequestParam(value = "files", required = false) MultipartFile[] files) throws IOException {
        try {
            logger.info("Creating post for user: {}", userId);
            Post post = new Post();
            post.setUserId(userId);
            post.setDescription(description);
            post.setCreatedAt(LocalDateTime.now().toString());

            List<String> mediaUrls = new ArrayList<>();
            if (files != null && files.length > 0) {
                if (files.length > 3) {
                    throw new IllegalArgumentException("Maximum 3 media files allowed");
                }

                // Create uploads directory if it doesn't exist
                File uploadDir = new File(UPLOAD_DIR);
                if (!uploadDir.exists()) {
                    logger.info("Creating upload directory: {}", UPLOAD_DIR);
                    uploadDir.mkdirs();
                }

                // Save each file and generate a URL
                for (MultipartFile file : files) {
                    if (!file.isEmpty()) {
                        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
                        Path filePath = Paths.get(UPLOAD_DIR + fileName);
                        logger.info("Saving file to: {}", filePath);
                        Files.write(filePath, file.getBytes());
                        // URL to access the file (relative to the server)
                        String fileUrl = "/Uploads/" + fileName;
                        mediaUrls.add(fileUrl);
                        logger.info("Generated URL: {}", fileUrl);
                    }
                }
            }
            post.setMediaUrls(mediaUrls);

            Post savedPost = postRepository.save(post);
            logger.info("Post saved with ID: {}", savedPost.getId());
            return ResponseEntity.status(201).body(savedPost); // 201 Created
        } catch (IOException e) {
            logger.error("Failed to save media files: {}", e.getMessage());
            throw new RuntimeException("Failed to save media files: " + e.getMessage());
        }
    }

    /**
     * Retrieves all posts.
     * @return ResponseEntity with list of posts and HTTP 200 status.
     */
    @GetMapping
    public ResponseEntity<List<Post>> getAllPosts() {
        logger.info("Fetching all posts");
        List<Post> posts = postRepository.findAll();
        return ResponseEntity.ok(posts); // 200 OK
    }

    /**
     * Updates a post (only by the creator or admin).
     * @param id The post ID.
     * @param updatedPost The updated post details.
     * @param userId The ID (email) of the user making the request.
     * @param role The role of the user making the request.
     * @return ResponseEntity with the updated post and HTTP 200 status.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Post> updatePost(
            @PathVariable String id,
            @RequestBody Post updatedPost,
            @RequestHeader("userId") String userId,
            @RequestHeader("role") String role) {
        logger.info("Updating post ID: {} by user: {}", id, userId);
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Post not found"));

        // Check if the user is the creator or an admin
        if (!post.getUserId().equals(userId) && !"admin".equals(role)) {
            throw new IllegalStateException("Only the creator or an admin can update this post");
        }

        post.setDescription(updatedPost.getDescription());
        post.setMediaUrls(updatedPost.getMediaUrls());
        if (post.getMediaUrls() != null && post.getMediaUrls().size() > 3) {
            throw new IllegalArgumentException("Maximum 3 media files allowed");
        }

        Post savedPost = postRepository.save(post);
        logger.info("Post updated: {}", savedPost.getId());
        return ResponseEntity.ok(savedPost); // 200 OK
    }

    /**
     * Deletes a post (only by the creator or admin).
     * @param id The post ID.
     * @param userId The ID (email) of the user making the request.
     * @param role The role of the user making the request.
     * @return ResponseEntity with HTTP 204 status on success.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePost(
            @PathVariable String id,
            @RequestHeader("userId") String userId,
            @RequestHeader("role") String role) {
        logger.info("Deleting post ID: {} by user: {}", id, userId);
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Post not found"));

        // Check if the user is the creator or an admin
        if (!post.getUserId().equals(userId) && !"admin".equals(role)) {
            throw new IllegalStateException("Only the creator or an admin can delete this post");
        }

        // Delete associated media files
        if (post.getMediaUrls() != null) {
            for (String mediaUrl : post.getMediaUrls()) {
                File file = new File("." + mediaUrl); // Resolve relative path
                if (file.exists()) {
                    logger.info("Deleting file: {}", file.getPath());
                    file.delete();
                }
            }
        }

        postRepository.delete(post);
        logger.info("Post deleted: {}", id);
        return ResponseEntity.noContent().build(); // 204 No Content
    }

    /**
     * Adds a comment to a post.
     * @param postId The ID of the post.
     * @param comment The comment to add.
     * @param userId The ID (email) of the user making the comment.
     * @return ResponseEntity with the updated post and HTTP 200 status.
     */
    @PostMapping("/{postId}/comments")
    public ResponseEntity<Post> addComment(
            @PathVariable String postId,
            @RequestBody Comment comment,
            @RequestHeader("userId") String userId) {
        logger.info("Adding comment to post ID: {} by user: {}", postId, userId);
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found"));

        comment.setId(UUID.randomUUID().toString()); // Generate a unique ID for the comment
        comment.setUserId(userId);
        comment.setCreatedAt(LocalDateTime.now().toString());

        post.getComments().add(comment);
        Post savedPost = postRepository.save(post);
        logger.info("Comment added to post: {}", postId);
        return ResponseEntity.ok(savedPost); // 200 OK
    }

    /**
     * Updates a comment on a post (only by the commenter).
     * @param postId The ID of the post.
     * @param commentId The ID of the comment.
     * @param updatedComment The updated comment content.
     * @param userId The ID (email) of the user making the request.
     * @return ResponseEntity with the updated post and HTTP 200 status.
     */
    @PutMapping("/{postId}/comments/{commentId}")
    public ResponseEntity<Post> updateComment(
            @PathVariable String postId,
            @PathVariable String commentId,
            @RequestBody Comment updatedComment,
            @RequestHeader("userId") String userId) {
        logger.info("Updating comment ID: {} in post ID: {} by user: {}", commentId, postId, userId);
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found"));

        Comment comment = post.getComments().stream()
                .filter(c -> c.getId().equals(commentId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Comment not found"));

        // Check if the user is the commenter
        if (!comment.getUserId().equals(userId)) {
            throw new IllegalStateException("Only the commenter can update this comment");
        }

        comment.setContent(updatedComment.getContent());
        Post savedPost = postRepository.save(post);
        logger.info("Comment updated in post: {}", postId);
        return ResponseEntity.ok(savedPost); // 200 OK
    }

    /**
     * Deletes a comment on a post (only by the commenter).
     * @param postId The ID of the post.
     * @param commentId The ID of the comment.
     * @param userId The ID (email) of the user making the request.
     * @return ResponseEntity with the updated post and HTTP 200 status.
     */
    @DeleteMapping("/{postId}/comments/{commentId}")
    public ResponseEntity<Post> deleteComment(
            @PathVariable String postId,
            @PathVariable String commentId,
            @RequestHeader("userId") String userId) {
        logger.info("Deleting comment ID: {} in post ID: {} by user: {}", commentId, postId, userId);
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found"));

        Comment comment = post.getComments().stream()
                .filter(c -> c.getId().equals(commentId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Comment not found"));

        // Check if the user is the commenter
        if (!comment.getUserId().equals(userId)) {
            throw new IllegalStateException("Only the commenter can delete this comment");
        }

        post.getComments().remove(comment);
        Post savedPost = postRepository.save(post);
        logger.info("Comment deleted from post: {}", postId);
        return ResponseEntity.ok(savedPost); // 200 OK
    }
}