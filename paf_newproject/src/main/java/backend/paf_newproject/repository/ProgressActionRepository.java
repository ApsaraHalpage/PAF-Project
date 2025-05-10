package backend.paf_newproject.repository;

import backend.paf_newproject.model.ProgressAction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

/**
 * Repository interface for ProgressAction entities.
 */
public interface ProgressActionRepository extends MongoRepository<ProgressAction, String> {
    List<ProgressAction> findByStudentIdAndCourseId(String studentId, String courseId);
    boolean existsByStudentIdAndCourseIdAndActionType(String studentId, String courseId, String actionType);
}