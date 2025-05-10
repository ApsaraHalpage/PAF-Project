package backend.paf_newproject.repository;

import backend.paf_newproject.model.Feedback;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

/**
 * Repository interface for Feedback collection.
 */
public interface FeedbackRepository extends MongoRepository<Feedback, String> {

    @Query("{ 'courseId': ?0 }")
    List<Feedback> findByCourseId(String courseId);

    @Query("{ 'userId': ?0, 'courseId': ?1, 'actionType': ?2 }")
    boolean existsByStudentIdAndCourseIdAndActionType(String studentId, String courseId, String actionType);
}