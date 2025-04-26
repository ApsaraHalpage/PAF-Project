package backend.paf_newproject.repository;

import backend.paf_newproject.model.Course;
import org.springframework.data.mongodb.repository.MongoRepository;

/**
 * Repository interface for Course entities.
 */
public interface CourseRepository extends MongoRepository<Course, String> {
}