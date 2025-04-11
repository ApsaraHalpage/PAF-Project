package backend.paf_newproject.repository;

import backend.paf_newproject.model.Post;
import org.springframework.data.mongodb.repository.MongoRepository;

/**
 * Repository interface for Post entities.
 */
public interface PostRepository extends MongoRepository<Post, String> {
}