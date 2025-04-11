package backend.paf_newproject.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    private String id; // MongoDB uses String for IDs by default
    private String username;
    private String email;
    private String password; // Will store the password in plain text (not secure for production)
    private String role; // Added role field (e.g., "admin" or "student")
}