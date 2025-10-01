package speechToImage;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@CrossOrigin(origins = "http://localhost:5173") 
@RestController
@RequestMapping("/api/speech-to-image")
public class SpeechToImageController {

    private final SpeechToImageService speechToImageService;

    public SpeechToImageController(SpeechToImageService speechToImageService) {
        this.speechToImageService = speechToImageService;
    }

    @PostMapping
    public ResponseEntity<byte[]> speechToImage(@RequestParam("file") MultipartFile file) throws IOException {
        byte[] imageBytes = speechToImageService.convertSpeechToImage(file);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.IMAGE_PNG);

        return ResponseEntity.ok()
                .headers(headers)
                .body(imageBytes);
    }
}
