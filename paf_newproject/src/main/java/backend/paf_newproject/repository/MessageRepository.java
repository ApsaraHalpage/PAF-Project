package backend.paf_newproject.repository;

import backend.paf_newproject.model.Message;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

/**
 * Repository interface for Message entities.
 */
public interface MessageRepository extends MongoRepository<Message, String> {
    List<Message> findBySenderId(String senderId);
}