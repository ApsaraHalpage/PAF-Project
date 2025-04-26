package backend.paf_newproject.repository;

import backend.paf_newproject.model.Progress;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

/**
 * Repository interface for Progress entities.
 */
public interface ProgressRepository extends MongoRepository<Progress, String> {
    List<Progress> findByStudentId(String studentId);
    Progress findByStudentIdAndCourseId(String studentId, String courseId);
}