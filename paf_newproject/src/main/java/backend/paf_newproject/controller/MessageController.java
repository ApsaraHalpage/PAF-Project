package backend.paf_newproject.controller;

import backend.paf_newproject.model.Message;
import backend.paf_newproject.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * RESTful controller for managing messages to the admin.
 */
@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageRepository messageRepository;

    /**
     * Sends a message to the admin.
     * @param message The message details.
     * @param senderId The ID (email) of the sender.
     * @return ResponseEntity with the created message and HTTP 201 status.
     */
    @PostMapping
    public ResponseEntity<Message> sendMessage(
            @RequestBody Message message,
            @RequestHeader("senderId") String senderId) {
        message.setSenderId(senderId);
        message.setCreatedAt(LocalDateTime.now().toString());
        Message savedMessage = messageRepository.save(message);
        return ResponseEntity.status(201).body(savedMessage); // 201 Created
    }

    /**
     * Retrieves all messages sent by a user.
     * @param senderId The ID (email) of the sender.
     * @return ResponseEntity with the list of messages and HTTP 200 status.
     */
    @GetMapping
    public ResponseEntity<List<Message>> getMessagesBySender(
            @RequestHeader("senderId") String senderId) {
        List<Message> messages = messageRepository.findBySenderId(senderId);
        return ResponseEntity.ok(messages); // 200 OK
    }

    /**
     * Updates a message (only by the sender).
     * @param id The message ID.
     * @param updatedMessage The updated message content.
     * @param senderId The ID (email) of the sender.
     * @return ResponseEntity with the updated message and HTTP 200 status.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Message> updateMessage(
            @PathVariable String id,
            @RequestBody Message updatedMessage,
            @RequestHeader("senderId") String senderId) {
        Message message = messageRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Message not found"));

        // Check if the user is the sender
        if (!message.getSenderId().equals(senderId)) {
            throw new IllegalStateException("Only the sender can update this message");
        }

        message.setContent(updatedMessage.getContent());
        Message savedMessage = messageRepository.save(message);
        return ResponseEntity.ok(savedMessage); // 200 OK
    }

    /**
     * Deletes a message (only by the sender).
     * @param id The message ID.
     * @param senderId The ID (email) of the sender.
     * @return ResponseEntity with HTTP 204 status on success.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMessage(
            @PathVariable String id,
            @RequestHeader("senderId") String senderId) {
        Message message = messageRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Message not found"));

        // Check if the user is the sender
        if (!message.getSenderId().equals(senderId)) {
            throw new IllegalStateException("Only the sender can delete this message");
        }

        messageRepository.delete(message);
        return ResponseEntity.noContent().build(); // 204 No Content
    }
}